"""Quote and contact enquiries (no login) and their follow-up history."""

from ipaddress import IPv4Address, IPv6Address
from typing import Any

from sqlalchemy import ForeignKey, Sequence, String, Text, text
from sqlalchemy.dialects.postgresql import INET
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, BigInt, CreatedAt, IntPk, TimestampMixin, str_enum
from app.models.enums import EnquiryStatus, EnquiryType

# Numbers for GP-ENQ-0001. A sequence never hands out the same number twice,
# even under concurrent requests.
enquiry_reference_seq = Sequence("enquiry_reference_seq", metadata=Base.metadata)


class Enquiry(TimestampMixin, Base):
    __tablename__ = "enquiries"

    id: Mapped[IntPk]
    reference: Mapped[str] = mapped_column(String(20), unique=True)
    type: Mapped[EnquiryType] = mapped_column(str_enum(EnquiryType, "type"))
    name: Mapped[str] = mapped_column(String(120))
    organisation: Mapped[str | None] = mapped_column(String(200))
    email: Mapped[str] = mapped_column(String(254))
    phone: Mapped[str | None] = mapped_column(String(20))
    location: Mapped[str | None] = mapped_column(String(200))
    product_id: Mapped[BigInt | None] = mapped_column(
        ForeignKey("products.id", ondelete="SET NULL"), index=True
    )
    service_id: Mapped[BigInt | None] = mapped_column(
        ForeignKey("services.id", ondelete="SET NULL"), index=True
    )
    quantity_or_scale: Mapped[str | None] = mapped_column(String(200))
    budget: Mapped[str | None] = mapped_column(String(30))  # one of BUDGET_RANGES
    message: Mapped[str | None] = mapped_column(Text)
    consent: Mapped[bool] = mapped_column(server_default=text("false"))
    source_page: Mapped[str | None] = mapped_column(String(1024))
    utm: Mapped[dict[str, Any]] = mapped_column(server_default=text("'{}'::jsonb"))
    ip: Mapped[IPv4Address | IPv6Address | None] = mapped_column(INET)
    user_agent: Mapped[str | None] = mapped_column(String(512))
    status: Mapped[EnquiryStatus] = mapped_column(
        str_enum(EnquiryStatus, "status"), server_default=EnquiryStatus.NEW.value, index=True
    )
    assigned_to_id: Mapped[BigInt | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"), index=True
    )

    notes: Mapped[list["EnquiryNote"]] = relationship(
        back_populates="enquiry", order_by="EnquiryNote.id", lazy="raise"
    )


class EnquiryNote(Base):
    __tablename__ = "enquiry_notes"

    id: Mapped[IntPk]
    enquiry_id: Mapped[BigInt] = mapped_column(
        ForeignKey("enquiries.id", ondelete="CASCADE"), index=True
    )
    user_id: Mapped[BigInt | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"))
    note: Mapped[str | None] = mapped_column(Text)
    status_from: Mapped[EnquiryStatus | None] = mapped_column(
        str_enum(EnquiryStatus, "status_from")
    )
    status_to: Mapped[EnquiryStatus | None] = mapped_column(str_enum(EnquiryStatus, "status_to"))
    created_at: Mapped[CreatedAt]

    enquiry: Mapped[Enquiry] = relationship(back_populates="notes", lazy="raise")
