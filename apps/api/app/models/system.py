"""Postgres-backed infrastructure that replaces Redis and a message queue:
rate-limit counters, an email outbox and a background job table."""

from datetime import datetime
from typing import Any

from sqlalchemy import Index, Integer, SmallInteger, String, Text, text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, IntPk, TimestampMixin, str_enum
from app.models.enums import JobStatus, OutboxStatus


class RateLimitBucket(Base):
    """Fixed-window counter, e.g. key 'login:ip:1.2.3.4' per minute.
    Incremented with one INSERT ... ON CONFLICT; old windows are purged by a job."""

    __tablename__ = "rate_limit_buckets"

    key: Mapped[str] = mapped_column(String(200), primary_key=True)
    window_start: Mapped[datetime] = mapped_column(primary_key=True, index=True)
    count: Mapped[int] = mapped_column(Integer, server_default=text("0"))


class EmailOutbox(TimestampMixin, Base):
    """Emails are saved here inside the same transaction as the enquiry or
    order, then sent (with retries) by the worker. A slow Brevo never breaks a request."""

    __tablename__ = "email_outbox"
    __table_args__ = (Index(None, "status", "send_after"),)

    id: Mapped[IntPk]
    to_email: Mapped[str] = mapped_column(String(254))
    template: Mapped[str] = mapped_column(String(100))
    params: Mapped[dict[str, Any]] = mapped_column(server_default=text("'{}'::jsonb"))
    status: Mapped[OutboxStatus] = mapped_column(
        str_enum(OutboxStatus, "status"), server_default=OutboxStatus.PENDING.value
    )
    attempts: Mapped[int] = mapped_column(SmallInteger, server_default=text("0"))
    last_error: Mapped[str | None] = mapped_column(Text)
    send_after: Mapped[datetime] = mapped_column(server_default=text("now()"))
    sent_at: Mapped[datetime | None]


class Job(TimestampMixin, Base):
    """Background and scheduled work (expire unpaid orders, reconcile payments,
    purge sessions). Workers claim rows with SELECT ... FOR UPDATE SKIP LOCKED."""

    __tablename__ = "jobs"
    __table_args__ = (Index(None, "status", "run_at"),)

    id: Mapped[IntPk]
    kind: Mapped[str] = mapped_column(String(100))
    payload: Mapped[dict[str, Any]] = mapped_column(server_default=text("'{}'::jsonb"))
    status: Mapped[JobStatus] = mapped_column(
        str_enum(JobStatus, "status"), server_default=JobStatus.QUEUED.value
    )
    run_at: Mapped[datetime] = mapped_column(server_default=text("now()"))
    attempts: Mapped[int] = mapped_column(SmallInteger, server_default=text("0"))
    max_attempts: Mapped[int] = mapped_column(SmallInteger, server_default=text("5"))
    last_error: Mapped[str | None] = mapped_column(Text)
    locked_at: Mapped[datetime | None]
