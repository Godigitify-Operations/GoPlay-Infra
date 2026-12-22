"""Queue background work in Postgres (the Job table). The worker runs it."""

from datetime import datetime
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from prisma.models import Job

REVALIDATE = "web.revalidate"
DELETE_FILES = "uploadthing.delete_files"
RENAME_FILES = "uploadthing.rename_files"  # payload: {"updates": [{"file_key", "new_name"}]}

# Cache tags used by the public website (client/src/lib/api/public.ts).
TAG_CATALOGUE = "catalogue"  # categories, products, services, industries, projects, menu
TAG_CONTENT = "content"  # pages and FAQs
TAG_REDIRECTS = "redirects"
TAG_SITE = "site"  # site settings and site lists (home sections, About page)


def enqueue(
    db: AsyncSession,
    kind: str,
    payload: dict[str, Any] | None = None,
    run_at: datetime | None = None,
) -> None:
    job = Job(kind=kind, payload=payload or {})
    if run_at is not None:
        job.run_at = run_at
    db.add(job)


def revalidate(db: AsyncSession, *tags: str) -> None:
    """Ask the website to refresh pages using these tags (after the commit)."""
    enqueue(db, REVALIDATE, {"tags": sorted(set(tags))})
