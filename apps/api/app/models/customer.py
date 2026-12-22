"""Shop customers: their logins (gp_customer), addresses and one-time codes."""

from datetime import datetime
from ipaddress import IPv4Address, IPv6Address

from sqlalchemy import CheckConstraint, ForeignKey, Index, SmallInteger, String, text
from sqlalchemy.dialects.postgresql import INET
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, BigInt, CreatedAt, IntPk, TimestampMixin, str_enum
from app.models.enums import TokenPurpose


class Customer(TimestampMixin, Base):
    __tablename__ = "customers"

    id: Mapped[IntPk]
    name: Mapped[str] = mapped_column(String(120))
    email: Mapped[str] = mapped_column(String(254), unique=True)  # stored lowercased
    phone: Mapped[str | None] = mapped_column(String(20))
    password_hash: Mapped[str] = mapped_column(String(255))
    email_verified_at: Mapped[datetime | None]
    is_active: Mapped[bool] = mapped_column(server_default=text("true"))

    addresses: Mapped[list["Address"]] = relationship(
        back_populates="customer", order_by="Address.id", lazy="raise"
    )


class CustomerSession(Base):
    """Only a SHA-256 hash of the cookie token is stored, never the token."""

    __tablename__ = "customer_sessions"

    id: Mapped[IntPk]
    token_hash: Mapped[str] = mapped_column(String(64), unique=True)
    customer_id: Mapped[BigInt] = mapped_column(
        ForeignKey("customers.id", ondelete="CASCADE"), index=True
    )
    expires_at: Mapped[datetime] = mapped_column(index=True)
    ip: Mapped[IPv4Address | IPv6Address | None] = mapped_column(INET)
    user_agent: Mapped[str | None] = mapped_column(String(512))
    created_at: Mapped[CreatedAt]
    last_seen_at: Mapped[CreatedAt]


class Address(TimestampMixin, Base):
    __tablename__ = "addresses"
    __table_args__ = (
        # At most one default address per customer.
        Index(
            "uq_addresses_one_default",
            "customer_id",
            unique=True,
            postgresql_where=text("is_default"),
        ),
        CheckConstraint("pincode ~ '^[1-9][0-9]{5}$'", name="pincode"),
    )

    id: Mapped[IntPk]
    customer_id: Mapped[BigInt] = mapped_column(
        ForeignKey("customers.id", ondelete="CASCADE"), index=True
    )
    label: Mapped[str | None] = mapped_column(String(50))  # Home, Office ...
    name: Mapped[str] = mapped_column(String(120))
    line1: Mapped[str] = mapped_column(String(200))
    line2: Mapped[str | None] = mapped_column(String(200))
    city: Mapped[str] = mapped_column(String(100))
    state: Mapped[str] = mapped_column(String(100))
    pincode: Mapped[str] = mapped_column(String(6))
    country: Mapped[str] = mapped_column(String(2), server_default=text("'IN'"))
    phone: Mapped[str] = mapped_column(String(20))
    is_default: Mapped[bool] = mapped_column(server_default=text("false"))

    customer: Mapped[Customer] = relationship(back_populates="addresses", lazy="raise")


class VerificationToken(Base):
    """Email OTP and password-reset codes, for a customer or an admin user.
    Only a hash of the code is stored; attempts are capped."""

    __tablename__ = "verification_tokens"
    __table_args__ = (
        CheckConstraint("(customer_id IS NOT NULL) <> (user_id IS NOT NULL)", name="one_owner"),
    )

    id: Mapped[IntPk]
    purpose: Mapped[TokenPurpose] = mapped_column(str_enum(TokenPurpose, "purpose"))
    customer_id: Mapped[BigInt | None] = mapped_column(
        ForeignKey("customers.id", ondelete="CASCADE"), index=True
    )
    user_id: Mapped[BigInt | None] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    code_hash: Mapped[str] = mapped_column(String(64))
    attempts: Mapped[int] = mapped_column(SmallInteger, server_default=text("0"))
    expires_at: Mapped[datetime] = mapped_column(index=True)
    used_at: Mapped[datetime | None]
    created_at: Mapped[CreatedAt]
