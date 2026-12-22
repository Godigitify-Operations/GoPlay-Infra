"""Background worker: sends queued emails and runs jobs. Postgres is the queue
(no Redis): rows are claimed with SELECT ... FOR UPDATE SKIP LOCKED, so several
workers can run side by side without doing anything twice.

Usage: uv run python -m app.worker
"""

import asyncio
import contextlib
import logging
import signal
from collections.abc import Awaitable, Callable
from datetime import UTC, datetime, timedelta
from typing import Any

import httpx2
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.db.session import get_sessionmaker
from app.models import (
    AdminSession,
    CustomerSession,
    EmailOutbox,
    Job,
    RateLimitBucket,
    VerificationToken,
)
from app.models.enums import JobStatus, OutboxStatus
from app.services import email_brevo, jobs, uploadthing
from app.services.email_templates import render

log = logging.getLogger("worker")

BATCH = 20
POLL_SECONDS = 2.0
MAX_EMAIL_ATTEMPTS = 6
MAINTENANCE_EVERY = timedelta(hours=1)


def backoff(attempts: int) -> timedelta:
    """1, 2, 4, 8, 16 ... minutes, capped at 2 hours."""
    return timedelta(minutes=min(2 ** (attempts - 1), 120))


async def process_outbox(db: AsyncSession) -> int:
    now = datetime.now(UTC)
    rows = (
        (
            await db.execute(
                select(EmailOutbox)
                .where(EmailOutbox.status == OutboxStatus.PENDING, EmailOutbox.send_after <= now)
                .order_by(EmailOutbox.id)
                .limit(BATCH)
                .with_for_update(skip_locked=True)
            )
        )
        .scalars()
        .all()
    )
    for row in rows:
        params = dict(row.params)
        reply_to = params.pop("_reply_to", None)
        try:
            await email_brevo.send(row.to_email, render(row.template, params), reply_to)
        except Exception as exc:
            row.attempts += 1
            row.last_error = str(exc)[:2000]
            if row.attempts >= MAX_EMAIL_ATTEMPTS:
                row.status = OutboxStatus.FAILED
                log.error("Email %s failed for good: %s", row.id, exc)
            else:
                row.send_after = now + backoff(row.attempts)
                log.warning("Email %s failed (try %s): %s", row.id, row.attempts, exc)
        else:
            row.status = OutboxStatus.SENT
            row.sent_at = datetime.now(UTC)
    await db.commit()
    return len(rows)


async def _revalidate(payloads: list[dict[str, Any]]) -> None:
    tags = sorted({t for p in payloads for t in p.get("tags", [])})
    settings = get_settings()
    secret = settings.internal_api_secret
    if not tags:
        return
    async with httpx2.AsyncClient(timeout=15) as client:
        response = await client.post(
            f"{settings.web_internal_url}/api/revalidate",
            headers={"x-internal-secret": secret.get_secret_value() if secret else ""},
            json={"tags": tags},
        )
    response.raise_for_status()


async def _delete_files(payloads: list[dict[str, Any]]) -> None:
    keys = [k for p in payloads for k in p.get("file_keys", [])]
    if keys:
        await uploadthing.delete_files(keys)


async def _rename_files(payloads: list[dict[str, Any]]) -> None:
    # Later moves of the same file win: one rename per file.
    latest = {u["file_key"]: u["new_name"] for p in payloads for u in p.get("updates", [])}
    if latest:
        await uploadthing.rename_files(list(latest.items()))


# Each handler gets every payload of its kind from the batch, so repeated
# requests (e.g. ten saves = ten revalidations) are done once.
HANDLERS: dict[str, Callable[[list[dict[str, Any]]], Awaitable[None]]] = {
    jobs.REVALIDATE: _revalidate,
    jobs.DELETE_FILES: _delete_files,
    jobs.RENAME_FILES: _rename_files,
}


async def process_jobs(db: AsyncSession) -> int:
    now = datetime.now(UTC)
    rows = (
        (
            await db.execute(
                select(Job)
                .where(Job.status == JobStatus.QUEUED, Job.run_at <= now)
                .order_by(Job.id)
                .limit(BATCH)
                .with_for_update(skip_locked=True)
            )
        )
        .scalars()
        .all()
    )
    by_kind: dict[str, list[Job]] = {}
    for job in rows:
        by_kind.setdefault(job.kind, []).append(job)
    for kind, group in by_kind.items():
        handler = HANDLERS.get(kind)
        try:
            if handler is None:
                raise RuntimeError(f"No handler for job kind {kind!r}")
            await handler([j.payload for j in group])
        except Exception as exc:
            for job in group:
                job.attempts += 1
                job.last_error = str(exc)[:2000]
                if job.attempts >= job.max_attempts:
                    job.status = JobStatus.FAILED
                else:
                    job.run_at = now + backoff(job.attempts)
            log.warning("Job %s failed (%s jobs): %s", kind, len(group), exc)
        else:
            for job in group:
                job.status = JobStatus.DONE
    await db.commit()
    return len(rows)


async def maintenance(db: AsyncSession) -> None:
    """Delete data nobody needs any more."""
    now = datetime.now(UTC)
    await db.execute(
        delete(RateLimitBucket).where(RateLimitBucket.window_start < now - timedelta(days=1))
    )
    await db.execute(delete(AdminSession).where(AdminSession.expires_at < now))
    await db.execute(delete(CustomerSession).where(CustomerSession.expires_at < now))
    await db.execute(
        delete(VerificationToken).where(VerificationToken.expires_at < now - timedelta(days=1))
    )
    await db.execute(
        delete(Job).where(Job.status == JobStatus.DONE, Job.updated_at < now - timedelta(days=30))
    )
    await db.commit()


async def run_once() -> int:
    """One pass over emails and jobs; returns how many rows were handled."""
    maker = get_sessionmaker()
    async with maker() as db:
        emails = await process_outbox(db)
    async with maker() as db:
        done = await process_jobs(db)
    return emails + done


async def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
    stop = asyncio.Event()
    loop = asyncio.get_running_loop()
    for sig in (signal.SIGINT, signal.SIGTERM):
        with contextlib.suppress(NotImplementedError):
            loop.add_signal_handler(sig, stop.set)
    log.info("Worker started")
    next_maintenance = datetime.now(UTC)
    while not stop.is_set():
        try:
            handled = await run_once()
            if datetime.now(UTC) >= next_maintenance:
                async with get_sessionmaker()() as db:
                    await maintenance(db)
                next_maintenance = datetime.now(UTC) + MAINTENANCE_EVERY
        except Exception:
            log.exception("Worker pass failed")
            handled = 0
        if not handled:
            with contextlib.suppress(TimeoutError):
                await asyncio.wait_for(stop.wait(), timeout=POLL_SECONDS)
    log.info("Worker stopped")


if __name__ == "__main__":
    asyncio.run(main())
