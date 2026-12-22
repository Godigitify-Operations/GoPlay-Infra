"""The background worker: emails with retry, batched jobs."""

from typing import Any

import pytest
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app import worker
from app.models import EmailOutbox, Job
from app.models.enums import JobStatus, OutboxStatus
from app.services import email_brevo, uploadthing
from tests.db_utils import run_in_session


def _add(url: str, *rows: object) -> None:
    async def add(db: AsyncSession) -> None:
        db.add_all(rows)
        await db.commit()

    run_in_session(url, add)


def _all(url: str, model: type) -> list[Any]:
    async def q(db: AsyncSession) -> list[Any]:
        return list((await db.execute(select(model).order_by(model.id))).scalars())  # type: ignore[attr-defined]

    return run_in_session(url, q)


def _email() -> EmailOutbox:
    return EmailOutbox(
        to_email="asha@example.com",
        template="enquiry_confirmation",
        params={"name": "Asha", "reference": "GP-ENQ-0001", "about": None},
    )


def test_email_sent_without_brevo_key_is_logged(clean_db: str) -> None:
    _add(clean_db, _email())
    assert run_in_session(clean_db, worker.process_outbox) == 1
    [row] = _all(clean_db, EmailOutbox)
    assert row.status == OutboxStatus.SENT and row.sent_at is not None


def test_email_failure_backs_off_then_fails(clean_db: str, monkeypatch: pytest.MonkeyPatch) -> None:
    async def broken(*_: object) -> str:
        raise RuntimeError("Brevo down")

    monkeypatch.setattr(email_brevo, "send", broken)
    _add(clean_db, _email())
    run_in_session(clean_db, worker.process_outbox)
    [row] = _all(clean_db, EmailOutbox)
    assert row.status == OutboxStatus.PENDING and row.attempts == 1
    assert row.last_error == "Brevo down" and row.send_after > row.created_at
    # Not due yet: a second pass does nothing.
    assert run_in_session(clean_db, worker.process_outbox) == 0


def test_jobs_of_one_kind_run_once_together(clean_db: str, monkeypatch: pytest.MonkeyPatch) -> None:
    calls: list[list[dict[str, Any]]] = []

    async def fake(payloads: list[dict[str, Any]]) -> None:
        calls.append(payloads)

    monkeypatch.setitem(worker.HANDLERS, "web.revalidate", fake)
    _add(
        clean_db,
        Job(kind="web.revalidate", payload={"tags": ["catalogue"]}),
        Job(kind="web.revalidate", payload={"tags": ["content"]}),
        Job(kind="mystery", payload={}),
    )
    assert run_in_session(clean_db, worker.process_jobs) == 3
    assert calls == [[{"tags": ["catalogue"]}, {"tags": ["content"]}]]
    statuses = {j.kind: (j.status, j.attempts) for j in _all(clean_db, Job)}
    assert statuses["web.revalidate"] == (JobStatus.DONE, 0)
    assert statuses["mystery"] == (JobStatus.QUEUED, 1)


def test_backoff_grows_and_is_capped() -> None:
    steps = [worker.backoff(n).total_seconds() for n in range(1, 10)]
    assert steps == sorted(steps) and steps[0] > 0 and steps[-1] <= 6 * 3600


def test_rename_jobs_send_one_rename_per_file(
    clean_db: str, monkeypatch: pytest.MonkeyPatch
) -> None:
    sent: list[list[tuple[str, str]]] = []

    async def fake(updates: list[tuple[str, str]]) -> None:
        sent.append(updates)

    monkeypatch.setattr(uploadthing, "rename_files", fake)
    _add(
        clean_db,
        Job(
            kind="uploadthing.rename_files",
            payload={"updates": [{"file_key": "a", "new_name": "misc/a.jpg"}]},
        ),
        Job(
            kind="uploadthing.rename_files",
            payload={
                "updates": [
                    {"file_key": "a", "new_name": "products/cricket/a.jpg"},
                    {"file_key": "b", "new_name": "about/b.png"},
                ]
            },
        ),
    )
    assert run_in_session(clean_db, worker.process_jobs) == 2
    assert sent == [[("a", "products/cricket/a.jpg"), ("b", "about/b.png")]]
