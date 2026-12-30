from datetime import datetime
from enum import StrEnum

from sqlalchemy import DateTime, Enum, Index, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.db import Base, TimestampMixin, UUIDPrimaryKeyMixin


class EnquiryStatus(StrEnum):
    NEW = "new"
    CONTACTED = "contacted"
    SITE_VISIT = "site_visit"
    QUOTED = "quoted"
    WON = "won"
    LOST = "lost"


class Enquiry(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "enquiries"
    __table_args__ = (
        Index("ix_enquiries_status", "status"),
        Index("ix_enquiries_created_at_desc", "created_at"),
        Index("ix_enquiries_follow_up_at", "follow_up_at"),
        Index("ix_enquiries_site_visit_at", "site_visit_at"),
    )

    enquiry_no: Mapped[str] = mapped_column(String(32), unique=True, nullable=False)
    contact_name: Mapped[str] = mapped_column(String(160), nullable=False)
    phone: Mapped[str | None] = mapped_column(String(32), nullable=True)
    email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    location: Mapped[str] = mapped_column(String(160), nullable=False, default="")
    sport: Mapped[str] = mapped_column(String(160), nullable=False, default="")
    message: Mapped[str | None] = mapped_column(Text, nullable=True)

    status: Mapped[EnquiryStatus] = mapped_column(
        Enum(EnquiryStatus, name="enquiry_status", values_callable=lambda e: [m.value for m in e]),
        nullable=False,
        default=EnquiryStatus.NEW,
    )

    follow_up_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    site_visit_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
