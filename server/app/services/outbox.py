"""Queue an email in the same transaction as the change that causes it.
The worker sends it (with retries); a slow Brevo never fails a request."""

from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from app.services.email_templates import TEMPLATES
from prisma.models import EmailOutbox


def queue_email(
    db: AsyncSession,
    *,
    to: str,
    template: str,
    params: dict[str, Any],
    reply_to: str | None = None,
) -> None:
    if template not in TEMPLATES:
        raise ValueError(f"Unknown email template {template!r}")
    db.add(EmailOutbox(to_email=to, template=template, params={**params, "_reply_to": reply_to}))
