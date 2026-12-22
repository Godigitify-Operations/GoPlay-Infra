"""Editable pages, FAQs, redirects and the admin audit log."""

from datetime import datetime
from ipaddress import IPv4Address, IPv6Address
from typing import Any

from sqlalchemy import CheckConstraint, ForeignKey, Index, Integer, SmallInteger, String, Text, text
from sqlalchemy.dialects.postgresql import INET
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, BigInt, CreatedAt, IntPk, TimestampMixin, str_enum
from app.models.enums import ContentStatus
from app.models.media import SeoMeta


class Page(TimestampMixin, Base):
    __tablename__ = "pages"

    id: Mapped[IntPk]
    slug: Mapped[str] = mapped_column(String(200), unique=True)
    title: Mapped[str] = mapped_column(String(200))
    blocks: Mapped[list[Any]] = mapped_column(server_default=text("'[]'::jsonb"))
    seo_id: Mapped[BigInt | None] = mapped_column(ForeignKey("seo_meta.id", ondelete="SET NULL"))
    status: Mapped[ContentStatus] = mapped_column(
        str_enum(ContentStatus, "status"), server_default=ContentStatus.DRAFT.value
    )
    published_at: Mapped[datetime | None]

    seo: Mapped[SeoMeta | None] = relationship(lazy="raise")


class Faq(TimestampMixin, Base):
    """A question by topic, optionally shown on one service or product category page."""

    __tablename__ = "faqs"

    id: Mapped[IntPk]
    question: Mapped[str] = mapped_column(Text)
    answer: Mapped[str] = mapped_column(Text)
    topic: Mapped[str] = mapped_column(String(100), index=True)
    service_id: Mapped[BigInt | None] = mapped_column(
        ForeignKey("services.id", ondelete="CASCADE"), index=True
    )
    category_id: Mapped[BigInt | None] = mapped_column(
        ForeignKey("categories.id", ondelete="CASCADE"), index=True
    )
    sort_order: Mapped[int] = mapped_column(Integer, server_default=text("0"))
    status: Mapped[ContentStatus] = mapped_column(
        str_enum(ContentStatus, "status"), server_default=ContentStatus.DRAFT.value
    )


class Redirect(TimestampMixin, Base):
    """Old URL to new URL. Checked when a page is not found (not on every request)."""

    __tablename__ = "redirects"
    __table_args__ = (CheckConstraint("code IN (301, 302)", name="code"),)

    id: Mapped[IntPk]
    from_path: Mapped[str] = mapped_column(String(1024), unique=True)
    to_path: Mapped[str] = mapped_column(String(1024))
    code: Mapped[int] = mapped_column(SmallInteger, server_default=text("301"))
    hits: Mapped[int] = mapped_column(Integer, server_default=text("0"))


class AuditLog(Base):
    """Who changed what in /admin. Rows are only ever inserted."""

    __tablename__ = "audit_logs"
    __table_args__ = (Index(None, "entity", "entity_id"),)

    id: Mapped[IntPk]
    user_id: Mapped[BigInt | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"))
    action: Mapped[str] = mapped_column(String(50))  # create, update, delete, login ...
    entity: Mapped[str] = mapped_column(String(50))
    entity_id: Mapped[str | None] = mapped_column(String(64))
    changes: Mapped[dict[str, Any]] = mapped_column(server_default=text("'{}'::jsonb"))
    ip: Mapped[IPv4Address | IPv6Address | None] = mapped_column(INET)
    at: Mapped[CreatedAt] = mapped_column(index=True)
