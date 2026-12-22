"""GENERATED from schema.prisma by generate.py. Do not edit: change schema.prisma,
then run `pnpm generate` in server/prisma."""

from datetime import datetime
from decimal import Decimal
from enum import StrEnum
from ipaddress import IPv4Address, IPv6Address
from typing import Any

import sqlalchemy as sa
from sqlalchemy.dialects import postgresql as pg
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, str_enum


_LABELS = {
    "surfaces_and_flooring": "Sports surfaces and flooring",
    "courts_grounds_training": "Courts, grounds and training",
    "model_3d": "3D model",
}

class _Labelled(StrEnum):
    """`label` is the text shown on screen."""

    @property
    def label(self) -> str:
        return _LABELS.get(self.value, self.value.replace("_", " ").capitalize())


class ContentStatus(_Labelled):
    DRAFT = "draft"
    PUBLISHED = "published"
    ARCHIVED = "archived"


class ProductGroup(_Labelled):
    """The 5 groups of the Products mega menu."""

    SPORTS_PRODUCTS = "sports_products"
    PLAY_AND_SPACES = "play_and_spaces"
    TRAINING_EQUIPMENT = "training_equipment"
    FLOORING = "flooring"
    MERCHANDISE = "merchandise"


class ServiceGroup(_Labelled):
    """The 5 groups of the Services mega menu."""

    SURFACES_AND_FLOORING = "surfaces_and_flooring"
    PLAY_EQUIPMENT = "play_equipment"
    COURTS_GROUNDS_TRAINING = "courts_grounds_training"
    FITNESS = "fitness"
    FURNITURE = "furniture"


class MediaType(_Labelled):
    IMAGE = "image"
    VIDEO = "video"
    DOCUMENT = "document"
    MODEL_3D = "model_3d"


class EnquiryType(_Labelled):
    QUOTE = "quote"
    CONTACT = "contact"


class EnquiryStatus(_Labelled):
    NEW = "new"
    UNDER_REVIEW = "under_review"
    CONTACTED = "contacted"
    IN_PROGRESS = "in_progress"
    CONVERTED = "converted"
    CLOSED = "closed"
    UNQUALIFIED = "unqualified"


class OrderStatus(_Labelled):
    PENDING_PAYMENT = "pending_payment"
    PAID = "paid"
    PACKED = "packed"
    SHIPPED = "shipped"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"
    REFUNDED = "refunded"


class PaymentStatus(_Labelled):
    CREATED = "created"
    SUCCESS = "success"
    FAILED = "failed"
    REFUNDED = "refunded"


class RefundStatus(_Labelled):
    PENDING = "pending"
    PROCESSED = "processed"
    FAILED = "failed"


class TokenPurpose(_Labelled):
    EMAIL_VERIFY = "email_verify"
    PASSWORD_RESET = "password_reset"


class OutboxStatus(_Labelled):
    PENDING = "pending"
    SENT = "sent"
    FAILED = "failed"


class JobStatus(_Labelled):
    QUEUED = "queued"
    RUNNING = "running"
    DONE = "done"
    FAILED = "failed"


# Link tables (many-to-many).
product_media = sa.Table(
    "product_media",
    Base.metadata,
    sa.Column("product_id", sa.BigInteger, sa.ForeignKey("products.id", ondelete="CASCADE"), primary_key=True),
    sa.Column("media_id", sa.BigInteger, sa.ForeignKey("media.id", ondelete="CASCADE"), primary_key=True),
    sa.Column("sort_order", sa.Integer, server_default=sa.text("0"), nullable=False),
)
project_categories = sa.Table(
    "project_categories",
    Base.metadata,
    sa.Column("project_id", sa.BigInteger, sa.ForeignKey("projects.id", ondelete="CASCADE"), primary_key=True),
    sa.Column("category_id", sa.BigInteger, sa.ForeignKey("categories.id", ondelete="CASCADE"), primary_key=True),
)
project_media = sa.Table(
    "project_media",
    Base.metadata,
    sa.Column("project_id", sa.BigInteger, sa.ForeignKey("projects.id", ondelete="CASCADE"), primary_key=True),
    sa.Column("media_id", sa.BigInteger, sa.ForeignKey("media.id", ondelete="CASCADE"), primary_key=True),
    sa.Column("sort_order", sa.Integer, server_default=sa.text("0"), nullable=False),
)
project_products = sa.Table(
    "project_products",
    Base.metadata,
    sa.Column("project_id", sa.BigInteger, sa.ForeignKey("projects.id", ondelete="CASCADE"), primary_key=True),
    sa.Column("product_id", sa.BigInteger, sa.ForeignKey("products.id", ondelete="CASCADE"), primary_key=True),
)
project_services = sa.Table(
    "project_services",
    Base.metadata,
    sa.Column("project_id", sa.BigInteger, sa.ForeignKey("projects.id", ondelete="CASCADE"), primary_key=True),
    sa.Column("service_id", sa.BigInteger, sa.ForeignKey("services.id", ondelete="CASCADE"), primary_key=True),
)
service_applications = sa.Table(
    "service_applications",
    Base.metadata,
    sa.Column("service_id", sa.BigInteger, sa.ForeignKey("services.id", ondelete="CASCADE"), primary_key=True),
    sa.Column("media_id", sa.BigInteger, sa.ForeignKey("media.id", ondelete="CASCADE"), primary_key=True),
    sa.Column("sort_order", sa.Integer, server_default=sa.text("0"), nullable=False),
)
service_media = sa.Table(
    "service_media",
    Base.metadata,
    sa.Column("service_id", sa.BigInteger, sa.ForeignKey("services.id", ondelete="CASCADE"), primary_key=True),
    sa.Column("media_id", sa.BigInteger, sa.ForeignKey("media.id", ondelete="CASCADE"), primary_key=True),
    sa.Column("sort_order", sa.Integer, server_default=sa.text("0"), nullable=False),
)
service_products = sa.Table(
    "service_products",
    Base.metadata,
    sa.Column("service_id", sa.BigInteger, sa.ForeignKey("services.id", ondelete="CASCADE"), primary_key=True),
    sa.Column("product_id", sa.BigInteger, sa.ForeignKey("products.id", ondelete="CASCADE"), primary_key=True),
)
shop_product_media = sa.Table(
    "shop_product_media",
    Base.metadata,
    sa.Column("shop_product_id", sa.BigInteger, sa.ForeignKey("shop_products.id", ondelete="CASCADE"), primary_key=True),
    sa.Column("media_id", sa.BigInteger, sa.ForeignKey("media.id", ondelete="CASCADE"), primary_key=True),
    sa.Column("sort_order", sa.Integer, server_default=sa.text("0"), nullable=False),
)
site_gallery = sa.Table(
    "site_gallery",
    Base.metadata,
    sa.Column("section", sa.String(30), primary_key=True),
    sa.Column("media_id", sa.BigInteger, sa.ForeignKey("media.id", ondelete="CASCADE"), primary_key=True),
    sa.Column("sort_order", sa.Integer, server_default=sa.text("0"), nullable=False),
)


class Address(Base):
    __tablename__ = "addresses"
    __table_args__ = (
        sa.Index("uq_addresses_one_default", "customer_id", unique=True, postgresql_where=sa.text("is_default")),
        sa.Index("ix_addresses_customer_id", "customer_id"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    customer_id: Mapped[int] = mapped_column(sa.BigInteger, sa.ForeignKey("customers.id", ondelete="CASCADE"))
    # Home, Office ...
    label: Mapped[str | None] = mapped_column(sa.String(50))
    name: Mapped[str] = mapped_column(sa.String(120))
    line1: Mapped[str] = mapped_column(sa.String(200))
    line2: Mapped[str | None] = mapped_column(sa.String(200))
    city: Mapped[str] = mapped_column(sa.String(100))
    state: Mapped[str] = mapped_column(sa.String(100))
    pincode: Mapped[str] = mapped_column(sa.String(6))
    country: Mapped[str] = mapped_column(sa.String(2), server_default=sa.text("'IN'"))
    phone: Mapped[str] = mapped_column(sa.String(20))
    is_default: Mapped[bool] = mapped_column(sa.Boolean, server_default=sa.text("false"))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())

    customer: Mapped["Customer"] = relationship(back_populates="addresses", foreign_keys=[customer_id], lazy="raise")


class AdminSession(Base):
    """Only a SHA-256 hash of the cookie token is stored, never the token."""

    __tablename__ = "admin_sessions"
    __table_args__ = (
        sa.UniqueConstraint("token_hash", name="uq_admin_sessions_token_hash"),
        sa.Index("ix_admin_sessions_expires_at", "expires_at"),
        sa.Index("ix_admin_sessions_user_id", "user_id"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    token_hash: Mapped[str] = mapped_column(sa.String(64))
    user_id: Mapped[int] = mapped_column(sa.BigInteger, sa.ForeignKey("users.id", ondelete="CASCADE"))
    expires_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True))
    ip: Mapped[IPv4Address | IPv6Address | None] = mapped_column(pg.INET)
    user_agent: Mapped[str | None] = mapped_column(sa.String(512))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    last_seen_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))


class AuditLog(Base):
    """Who changed what in /admin. Rows are only ever inserted."""

    __tablename__ = "audit_logs"
    __table_args__ = (
        sa.Index("ix_audit_logs_at", "at"),
        sa.Index("ix_audit_logs_entity_entity_id", "entity", "entity_id"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    user_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("users.id", ondelete="SET NULL"))
    # create, update, delete, login ...
    action: Mapped[str] = mapped_column(sa.String(50))
    entity: Mapped[str] = mapped_column(sa.String(50))
    entity_id: Mapped[str | None] = mapped_column(sa.String(64))
    changes: Mapped[dict[str, Any]] = mapped_column(pg.JSONB, server_default=sa.text("'{}'::jsonb"))
    ip: Mapped[IPv4Address | IPv6Address | None] = mapped_column(pg.INET)
    at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))


class CartItem(Base):
    __tablename__ = "cart_items"
    __table_args__ = (
        sa.UniqueConstraint("cart_id", "variant_id", name="uq_cart_items_cart_id_variant_id"),
        sa.Index("ix_cart_items_variant_id", "variant_id"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    cart_id: Mapped[int] = mapped_column(sa.BigInteger, sa.ForeignKey("carts.id", ondelete="CASCADE"))
    variant_id: Mapped[int] = mapped_column(sa.BigInteger, sa.ForeignKey("shop_product_variants.id", ondelete="CASCADE"))
    qty: Mapped[int] = mapped_column(sa.Integer)
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())

    cart: Mapped["Cart"] = relationship(back_populates="items", foreign_keys=[cart_id], lazy="raise")


class Cart(Base):
    """One cart per customer, saved in the database."""

    __tablename__ = "carts"
    __table_args__ = (
        sa.UniqueConstraint("customer_id", name="uq_carts_customer_id"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    customer_id: Mapped[int] = mapped_column(sa.BigInteger, sa.ForeignKey("customers.id", ondelete="CASCADE"))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())

    items: Mapped[list["CartItem"]] = relationship(back_populates="cart", foreign_keys="CartItem.cart_id", order_by="CartItem.id", lazy="raise")


class Category(Base):
    """A product category, e.g. Cricket. The 26 are grouped for the mega menu."""

    __tablename__ = "categories"
    __table_args__ = (
        sa.UniqueConstraint("slug", name="uq_categories_slug"),
        sa.Index("ix_categories_parent_id", "parent_id"),
        sa.Index("ix_categories_status", "status"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    name: Mapped[str] = mapped_column(sa.String(120))
    slug: Mapped[str] = mapped_column(sa.String(120))
    group: Mapped[ProductGroup] = mapped_column(str_enum(ProductGroup, "group"))
    parent_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("categories.id", ondelete="SET NULL"))
    summary: Mapped[str | None] = mapped_column(sa.Text)
    hero_image_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("media.id", ondelete="SET NULL"))
    sort_order: Mapped[int] = mapped_column(sa.Integer, server_default=sa.text("0"))
    seo_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("seo_meta.id", ondelete="SET NULL"))
    status: Mapped[ContentStatus] = mapped_column(str_enum(ContentStatus, "status"), server_default=sa.text("'draft'"))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())
    # catalogue PDF
    catalogue_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("media.id", ondelete="SET NULL"))

    catalogue: Mapped["Media | None"] = relationship(foreign_keys=[catalogue_id], lazy="raise")
    hero_image: Mapped["Media | None"] = relationship(foreign_keys=[hero_image_id], lazy="raise")
    children: Mapped[list["Category"]] = relationship(foreign_keys="Category.parent_id", lazy="raise")
    seo: Mapped["SeoMeta | None"] = relationship(foreign_keys=[seo_id], lazy="raise")
    products: Mapped[list["Product"]] = relationship(back_populates="category", foreign_keys="Product.category_id", lazy="raise")


class Certification(Base):
    """A certificate or standard. CRD: a claim is published only with its certificate,
    so publishing needs the certificate file or image."""

    __tablename__ = "certifications"
    __table_args__ = (
        sa.Index("ix_certifications_status", "status"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    name: Mapped[str] = mapped_column(sa.String(200))
    issuer: Mapped[str | None] = mapped_column(sa.String(200))
    summary: Mapped[str | None] = mapped_column(sa.Text)
    image_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("media.id", ondelete="SET NULL"))
    document_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("media.id", ondelete="SET NULL"))
    sort_order: Mapped[int] = mapped_column(sa.Integer, server_default=sa.text("0"))
    status: Mapped[ContentStatus] = mapped_column(str_enum(ContentStatus, "status"), server_default=sa.text("'draft'"))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())

    document: Mapped["Media | None"] = relationship(foreign_keys=[document_id], lazy="raise")
    image: Mapped["Media | None"] = relationship(foreign_keys=[image_id], lazy="raise")


class ClientLogo(Base):
    __tablename__ = "client_logos"
    __table_args__ = (
        sa.Index("ix_client_logos_status", "status"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    name: Mapped[str] = mapped_column(sa.String(200))
    logo_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("media.id", ondelete="SET NULL"))
    website_url: Mapped[str | None] = mapped_column(sa.String(500))
    sort_order: Mapped[int] = mapped_column(sa.Integer, server_default=sa.text("0"))
    status: Mapped[ContentStatus] = mapped_column(str_enum(ContentStatus, "status"), server_default=sa.text("'draft'"))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())

    logo: Mapped["Media | None"] = relationship(foreign_keys=[logo_id], lazy="raise")


class CustomerSession(Base):
    """Only a SHA-256 hash of the cookie token is stored, never the token."""

    __tablename__ = "customer_sessions"
    __table_args__ = (
        sa.UniqueConstraint("token_hash", name="uq_customer_sessions_token_hash"),
        sa.Index("ix_customer_sessions_customer_id", "customer_id"),
        sa.Index("ix_customer_sessions_expires_at", "expires_at"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    token_hash: Mapped[str] = mapped_column(sa.String(64))
    customer_id: Mapped[int] = mapped_column(sa.BigInteger, sa.ForeignKey("customers.id", ondelete="CASCADE"))
    expires_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True))
    ip: Mapped[IPv4Address | IPv6Address | None] = mapped_column(pg.INET)
    user_agent: Mapped[str | None] = mapped_column(sa.String(512))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    last_seen_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))


class Customer(Base):
    __tablename__ = "customers"
    __table_args__ = (
        sa.UniqueConstraint("email", name="uq_customers_email"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    name: Mapped[str] = mapped_column(sa.String(120))
    # stored lowercased
    email: Mapped[str] = mapped_column(sa.String(254))
    phone: Mapped[str | None] = mapped_column(sa.String(20))
    password_hash: Mapped[str] = mapped_column(sa.String(255))
    email_verified_at: Mapped[datetime | None] = mapped_column(sa.DateTime(timezone=True))
    is_active: Mapped[bool] = mapped_column(sa.Boolean, server_default=sa.text("true"))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())

    addresses: Mapped[list["Address"]] = relationship(back_populates="customer", foreign_keys="Address.customer_id", order_by="Address.id", lazy="raise")


class EmailOutbox(Base):
    """Emails are saved here inside the same transaction as the enquiry or
    order, then sent (with retries) by the worker. A slow Brevo never breaks a request."""

    __tablename__ = "email_outbox"
    __table_args__ = (
        sa.Index("ix_email_outbox_status_send_after", "status", "send_after"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    to_email: Mapped[str] = mapped_column(sa.String(254))
    template: Mapped[str] = mapped_column(sa.String(100))
    params: Mapped[dict[str, Any]] = mapped_column(pg.JSONB, server_default=sa.text("'{}'::jsonb"))
    status: Mapped[OutboxStatus] = mapped_column(str_enum(OutboxStatus, "status"), server_default=sa.text("'pending'"))
    attempts: Mapped[int] = mapped_column(sa.SmallInteger, server_default=sa.text("0"))
    last_error: Mapped[str | None] = mapped_column(sa.Text)
    send_after: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    sent_at: Mapped[datetime | None] = mapped_column(sa.DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())


class Enquiry(Base):
    __tablename__ = "enquiries"
    __table_args__ = (
        sa.UniqueConstraint("reference", name="uq_enquiries_reference"),
        sa.Index("ix_enquiries_assigned_to_id", "assigned_to_id"),
        sa.Index("ix_enquiries_product_id", "product_id"),
        sa.Index("ix_enquiries_service_id", "service_id"),
        sa.Index("ix_enquiries_status", "status"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    reference: Mapped[str] = mapped_column(sa.String(20))
    type: Mapped[EnquiryType] = mapped_column(str_enum(EnquiryType, "type"))
    name: Mapped[str] = mapped_column(sa.String(120))
    organisation: Mapped[str | None] = mapped_column(sa.String(200))
    email: Mapped[str] = mapped_column(sa.String(254))
    phone: Mapped[str | None] = mapped_column(sa.String(20))
    location: Mapped[str | None] = mapped_column(sa.String(200))
    product_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("products.id", ondelete="SET NULL"))
    service_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("services.id", ondelete="SET NULL"))
    quantity_or_scale: Mapped[str | None] = mapped_column(sa.String(200))
    message: Mapped[str | None] = mapped_column(sa.Text)
    consent: Mapped[bool] = mapped_column(sa.Boolean, server_default=sa.text("false"))
    source_page: Mapped[str | None] = mapped_column(sa.String(1024))
    utm: Mapped[dict[str, Any]] = mapped_column(pg.JSONB, server_default=sa.text("'{}'::jsonb"))
    ip: Mapped[IPv4Address | IPv6Address | None] = mapped_column(pg.INET)
    user_agent: Mapped[str | None] = mapped_column(sa.String(512))
    status: Mapped[EnquiryStatus] = mapped_column(str_enum(EnquiryStatus, "status"), server_default=sa.text("'new'"))
    assigned_to_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("users.id", ondelete="SET NULL"))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())
    # one of BUDGET_RANGES
    budget: Mapped[str | None] = mapped_column(sa.String(30))

    notes: Mapped[list["EnquiryNote"]] = relationship(back_populates="enquiry", foreign_keys="EnquiryNote.enquiry_id", order_by="EnquiryNote.id", lazy="raise")


class EnquiryNote(Base):
    __tablename__ = "enquiry_notes"
    __table_args__ = (
        sa.Index("ix_enquiry_notes_enquiry_id", "enquiry_id"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    enquiry_id: Mapped[int] = mapped_column(sa.BigInteger, sa.ForeignKey("enquiries.id", ondelete="CASCADE"))
    user_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("users.id", ondelete="SET NULL"))
    note: Mapped[str | None] = mapped_column(sa.Text)
    status_from: Mapped[EnquiryStatus | None] = mapped_column(str_enum(EnquiryStatus, "status_from"))
    status_to: Mapped[EnquiryStatus | None] = mapped_column(str_enum(EnquiryStatus, "status_to"))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))

    enquiry: Mapped["Enquiry"] = relationship(back_populates="notes", foreign_keys=[enquiry_id], lazy="raise")


class Faq(Base):
    """A question by topic, optionally shown on one service or product category page."""

    __tablename__ = "faqs"
    __table_args__ = (
        sa.Index("ix_faqs_category_id", "category_id"),
        sa.Index("ix_faqs_service_id", "service_id"),
        sa.Index("ix_faqs_topic", "topic"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    question: Mapped[str] = mapped_column(sa.Text)
    answer: Mapped[str] = mapped_column(sa.Text)
    topic: Mapped[str] = mapped_column(sa.String(100))
    service_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("services.id", ondelete="CASCADE"))
    category_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("categories.id", ondelete="CASCADE"))
    sort_order: Mapped[int] = mapped_column(sa.Integer, server_default=sa.text("0"))
    status: Mapped[ContentStatus] = mapped_column(str_enum(ContentStatus, "status"), server_default=sa.text("'draft'"))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())


class HomeSport(Base):
    """The main sports shown on the home page (CRD: 8 photos), each linking to a category."""

    __tablename__ = "home_sports"
    __table_args__ = (
        sa.Index("ix_home_sports_status", "status"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    name: Mapped[str] = mapped_column(sa.String(120))
    category_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("categories.id", ondelete="SET NULL"))
    image_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("media.id", ondelete="SET NULL"))
    sort_order: Mapped[int] = mapped_column(sa.Integer, server_default=sa.text("0"))
    status: Mapped[ContentStatus] = mapped_column(str_enum(ContentStatus, "status"), server_default=sa.text("'draft'"))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())

    category: Mapped["Category | None"] = relationship(foreign_keys=[category_id], lazy="raise")
    image: Mapped["Media | None"] = relationship(foreign_keys=[image_id], lazy="raise")


class Industry(Base):
    """Who we build for: schools, societies, academies ..."""

    __tablename__ = "industries"
    __table_args__ = (
        sa.UniqueConstraint("slug", name="uq_industries_slug"),
        sa.Index("ix_industries_status", "status"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    name: Mapped[str] = mapped_column(sa.String(120))
    slug: Mapped[str] = mapped_column(sa.String(120))
    summary: Mapped[str | None] = mapped_column(sa.Text)
    needs: Mapped[str | None] = mapped_column(sa.Text)
    hero_image_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("media.id", ondelete="SET NULL"))
    sort_order: Mapped[int] = mapped_column(sa.Integer, server_default=sa.text("0"))
    seo_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("seo_meta.id", ondelete="SET NULL"))
    status: Mapped[ContentStatus] = mapped_column(str_enum(ContentStatus, "status"), server_default=sa.text("'draft'"))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())

    hero_image: Mapped["Media | None"] = relationship(foreign_keys=[hero_image_id], lazy="raise")
    seo: Mapped["SeoMeta | None"] = relationship(foreign_keys=[seo_id], lazy="raise")


class IndustryPackage(Base):
    """A package offered to one industry, e.g. "School playground starter"."""

    __tablename__ = "industry_packages"
    __table_args__ = (
        sa.Index("ix_industry_packages_industry_id", "industry_id"),
        sa.Index("ix_industry_packages_status", "status"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    industry_id: Mapped[int] = mapped_column(sa.BigInteger, sa.ForeignKey("industries.id", ondelete="CASCADE"))
    name: Mapped[str] = mapped_column(sa.String(200))
    summary: Mapped[str | None] = mapped_column(sa.Text)
    # what's included
    items: Mapped[list[Any]] = mapped_column(pg.JSONB, server_default=sa.text("'[]'::jsonb"))
    image_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("media.id", ondelete="SET NULL"))
    sort_order: Mapped[int] = mapped_column(sa.Integer, server_default=sa.text("0"))
    status: Mapped[ContentStatus] = mapped_column(str_enum(ContentStatus, "status"), server_default=sa.text("'draft'"))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())

    image: Mapped["Media | None"] = relationship(foreign_keys=[image_id], lazy="raise")
    industry: Mapped["Industry"] = relationship(foreign_keys=[industry_id], lazy="raise")


class Job(Base):
    """Background and scheduled work (expire unpaid orders, reconcile payments,
    purge sessions). Workers claim rows with SELECT ... FOR UPDATE SKIP LOCKED."""

    __tablename__ = "jobs"
    __table_args__ = (
        sa.Index("ix_jobs_status_run_at", "status", "run_at"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    kind: Mapped[str] = mapped_column(sa.String(100))
    payload: Mapped[dict[str, Any]] = mapped_column(pg.JSONB, server_default=sa.text("'{}'::jsonb"))
    status: Mapped[JobStatus] = mapped_column(str_enum(JobStatus, "status"), server_default=sa.text("'queued'"))
    run_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    attempts: Mapped[int] = mapped_column(sa.SmallInteger, server_default=sa.text("0"))
    max_attempts: Mapped[int] = mapped_column(sa.SmallInteger, server_default=sa.text("5"))
    last_error: Mapped[str | None] = mapped_column(sa.Text)
    locked_at: Mapped[datetime | None] = mapped_column(sa.DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())


class Leader(Base):
    """Leadership team on the About page (CRD: 4 to 6 people)."""

    __tablename__ = "leaders"
    __table_args__ = (
        sa.Index("ix_leaders_status", "status"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    name: Mapped[str] = mapped_column(sa.String(120))
    role: Mapped[str] = mapped_column(sa.String(120))
    bio: Mapped[str | None] = mapped_column(sa.Text)
    photo_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("media.id", ondelete="SET NULL"))
    linkedin_url: Mapped[str | None] = mapped_column(sa.String(500))
    sort_order: Mapped[int] = mapped_column(sa.Integer, server_default=sa.text("0"))
    status: Mapped[ContentStatus] = mapped_column(str_enum(ContentStatus, "status"), server_default=sa.text("'draft'"))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())

    photo: Mapped["Media | None"] = relationship(foreign_keys=[photo_id], lazy="raise")


class Media(Base):
    __tablename__ = "media"
    __table_args__ = (
        sa.UniqueConstraint("file_key", name="uq_media_file_key"),
        sa.Index("ix_media_folder", "folder"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    # UploadThing key
    file_key: Mapped[str] = mapped_column(sa.String(255))
    url: Mapped[str] = mapped_column(sa.String(1024))
    type: Mapped[MediaType] = mapped_column(str_enum(MediaType, "type"))
    mime_type: Mapped[str] = mapped_column(sa.String(127))
    size_bytes: Mapped[int] = mapped_column(sa.BigInteger)
    alt: Mapped[str | None] = mapped_column(sa.String(300))
    width: Mapped[int | None] = mapped_column(sa.Integer)
    height: Mapped[int | None] = mapped_column(sa.Integer)
    uploaded_by_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("users.id", ondelete="SET NULL"))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())
    # original name, for the library
    file_name: Mapped[str | None] = mapped_column(sa.String(255))
    # Folder path, e.g. "products/cricket/cricket-turf" (see app/core/media_folders.py).
    folder: Mapped[str] = mapped_column(sa.String(200), server_default=sa.text("'misc'"))


class Milestone(Base):
    """A year on the About page timeline."""

    __tablename__ = "milestones"
    __table_args__ = (
        sa.Index("ix_milestones_status", "status"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    year: Mapped[int] = mapped_column(sa.SmallInteger)
    title: Mapped[str] = mapped_column(sa.String(200))
    text: Mapped[str | None] = mapped_column(sa.Text)
    image_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("media.id", ondelete="SET NULL"))
    sort_order: Mapped[int] = mapped_column(sa.Integer, server_default=sa.text("0"))
    status: Mapped[ContentStatus] = mapped_column(str_enum(ContentStatus, "status"), server_default=sa.text("'draft'"))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())

    image: Mapped["Media | None"] = relationship(foreign_keys=[image_id], lazy="raise")


class OrderItem(Base):
    """A line in an order. Name, variant and price are copied at order time,
    so later product edits don't change past orders."""

    __tablename__ = "order_items"
    __table_args__ = (
        sa.Index("ix_order_items_order_id", "order_id"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    order_id: Mapped[int] = mapped_column(sa.BigInteger, sa.ForeignKey("orders.id", ondelete="CASCADE"))
    variant_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("shop_product_variants.id", ondelete="SET NULL"))
    sku: Mapped[str] = mapped_column(sa.String(64))
    name: Mapped[str] = mapped_column(sa.String(200))
    variant_label: Mapped[str] = mapped_column(sa.String(100))
    unit_price_paise: Mapped[int] = mapped_column(sa.BigInteger)
    qty: Mapped[int] = mapped_column(sa.Integer)
    line_total_paise: Mapped[int] = mapped_column(sa.BigInteger)

    order: Mapped["Order"] = relationship(back_populates="items", foreign_keys=[order_id], lazy="raise")


class OrderStatusHistory(Base):
    __tablename__ = "order_status_history"
    __table_args__ = (
        sa.Index("ix_order_status_history_order_id", "order_id"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    order_id: Mapped[int] = mapped_column(sa.BigInteger, sa.ForeignKey("orders.id", ondelete="CASCADE"))
    from_status: Mapped[OrderStatus | None] = mapped_column(str_enum(OrderStatus, "from_status"))
    to_status: Mapped[OrderStatus] = mapped_column(str_enum(OrderStatus, "to_status"))
    user_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("users.id", ondelete="SET NULL"))
    note: Mapped[str | None] = mapped_column(sa.Text)
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))


class Order(Base):
    __tablename__ = "orders"
    __table_args__ = (
        sa.UniqueConstraint("order_no", name="uq_orders_order_no"),
        sa.Index("ix_orders_customer_id", "customer_id"),
        sa.Index("ix_orders_reserved_until", "reserved_until"),
        sa.Index("ix_orders_status", "status"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    order_no: Mapped[str] = mapped_column(sa.String(20))
    customer_id: Mapped[int] = mapped_column(sa.BigInteger, sa.ForeignKey("customers.id", ondelete="RESTRICT"))
    address_snapshot: Mapped[dict[str, Any]] = mapped_column(pg.JSONB)
    subtotal_paise: Mapped[int] = mapped_column(sa.BigInteger)
    shipping_paise: Mapped[int] = mapped_column(sa.BigInteger, server_default=sa.text("0"))
    tax_paise: Mapped[int] = mapped_column(sa.BigInteger, server_default=sa.text("0"))
    total_paise: Mapped[int] = mapped_column(sa.BigInteger)
    currency: Mapped[str] = mapped_column(sa.String(3), server_default=sa.text("'INR'"))
    status: Mapped[OrderStatus] = mapped_column(str_enum(OrderStatus, "status"), server_default=sa.text("'pending_payment'"))
    # Stock stays reserved until then; a job cancels unpaid orders after it.
    reserved_until: Mapped[datetime | None] = mapped_column(sa.DateTime(timezone=True))
    courier: Mapped[str | None] = mapped_column(sa.String(100))
    tracking_no: Mapped[str | None] = mapped_column(sa.String(100))
    notes: Mapped[str | None] = mapped_column(sa.Text)
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())

    items: Mapped[list["OrderItem"]] = relationship(back_populates="order", foreign_keys="OrderItem.order_id", order_by="OrderItem.id", lazy="raise")
    payments: Mapped[list["Payment"]] = relationship(back_populates="order", foreign_keys="Payment.order_id", order_by="Payment.id", lazy="raise")


class Page(Base):
    __tablename__ = "pages"
    __table_args__ = (
        sa.UniqueConstraint("slug", name="uq_pages_slug"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    slug: Mapped[str] = mapped_column(sa.String(200))
    title: Mapped[str] = mapped_column(sa.String(200))
    blocks: Mapped[list[Any]] = mapped_column(pg.JSONB, server_default=sa.text("'[]'::jsonb"))
    seo_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("seo_meta.id", ondelete="SET NULL"))
    status: Mapped[ContentStatus] = mapped_column(str_enum(ContentStatus, "status"), server_default=sa.text("'draft'"))
    published_at: Mapped[datetime | None] = mapped_column(sa.DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())

    seo: Mapped["SeoMeta | None"] = relationship(foreign_keys=[seo_id], lazy="raise")


class PaymentEvent(Base):
    """Every gateway webhook, stored once. The unique (gateway, event_id) makes a
    repeated webhook a no-op, so stock and emails are never processed twice."""

    __tablename__ = "payment_events"
    __table_args__ = (
        sa.UniqueConstraint("gateway", "event_id", name="uq_payment_events_gateway_event_id"),
        sa.Index("ix_payment_events_payment_id", "payment_id"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    gateway: Mapped[str] = mapped_column(sa.String(30))
    event_id: Mapped[str] = mapped_column(sa.String(100))
    event_type: Mapped[str] = mapped_column(sa.String(100))
    payment_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("payments.id", ondelete="SET NULL"))
    payload: Mapped[dict[str, Any]] = mapped_column(pg.JSONB)
    received_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    processed_at: Mapped[datetime | None] = mapped_column(sa.DateTime(timezone=True))


class Payment(Base):
    """One payment attempt with the gateway. Card data never reaches us."""

    __tablename__ = "payments"
    __table_args__ = (
        sa.UniqueConstraint("gateway_order_id", name="uq_payments_gateway_order_id"),
        sa.UniqueConstraint("gateway_payment_id", name="uq_payments_gateway_payment_id"),
        sa.Index("ix_payments_order_id", "order_id"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    order_id: Mapped[int] = mapped_column(sa.BigInteger, sa.ForeignKey("orders.id", ondelete="RESTRICT"))
    gateway: Mapped[str] = mapped_column(sa.String(30))
    gateway_order_id: Mapped[str] = mapped_column(sa.String(100))
    gateway_payment_id: Mapped[str | None] = mapped_column(sa.String(100))
    amount_paise: Mapped[int] = mapped_column(sa.BigInteger)
    status: Mapped[PaymentStatus] = mapped_column(str_enum(PaymentStatus, "status"), server_default=sa.text("'created'"))
    verified_at: Mapped[datetime | None] = mapped_column(sa.DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())

    order: Mapped["Order"] = relationship(back_populates="payments", foreign_keys=[order_id], lazy="raise")


class Product(Base):
    """A catalogue item inside a category. Quote only, never in the cart."""

    __tablename__ = "products"
    __table_args__ = (
        sa.UniqueConstraint("sku", name="uq_products_sku"),
        sa.UniqueConstraint("category_id", "slug", name="uq_products_category_id_slug"),
        sa.Index("ix_products_category_id", "category_id"),
        sa.Index("ix_products_status", "status"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    sku: Mapped[str | None] = mapped_column(sa.String(64))
    name: Mapped[str] = mapped_column(sa.String(200))
    slug: Mapped[str] = mapped_column(sa.String(200))
    category_id: Mapped[int] = mapped_column(sa.BigInteger, sa.ForeignKey("categories.id", ondelete="RESTRICT"))
    description: Mapped[str | None] = mapped_column(sa.Text)
    # Ordered datasheet rows [{"label": ..., "value": ...}] (jsonb objects lose key order).
    specs: Mapped[list[Any]] = mapped_column(pg.JSONB, server_default=sa.text("'[]'::jsonb"))
    variants: Mapped[list[Any]] = mapped_column(pg.JSONB, server_default=sa.text("'[]'::jsonb"))
    datasheet_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("media.id", ondelete="SET NULL"))
    enquiry_enabled: Mapped[bool] = mapped_column(sa.Boolean, server_default=sa.text("true"))
    sort_order: Mapped[int] = mapped_column(sa.Integer, server_default=sa.text("0"))
    seo_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("seo_meta.id", ondelete="SET NULL"))
    status: Mapped[ContentStatus] = mapped_column(str_enum(ContentStatus, "status"), server_default=sa.text("'draft'"))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())

    category: Mapped["Category"] = relationship(back_populates="products", foreign_keys=[category_id], lazy="raise")
    datasheet: Mapped["Media | None"] = relationship(foreign_keys=[datasheet_id], lazy="raise")
    seo: Mapped["SeoMeta | None"] = relationship(foreign_keys=[seo_id], lazy="raise")
    services: Mapped[list["Service"]] = relationship(secondary=service_products, back_populates="products", lazy="raise")
    gallery: Mapped[list["Media"]] = relationship(secondary=product_media, order_by=product_media.c.sort_order, lazy="raise")


class Project(Base):
    __tablename__ = "projects"
    __table_args__ = (
        sa.UniqueConstraint("slug", name="uq_projects_slug"),
        sa.Index("ix_projects_industry_id", "industry_id"),
        sa.Index("ix_projects_status", "status"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    title: Mapped[str] = mapped_column(sa.String(200))
    slug: Mapped[str] = mapped_column(sa.String(200))
    location: Mapped[str | None] = mapped_column(sa.String(200))
    year: Mapped[int | None] = mapped_column(sa.SmallInteger)
    client_name: Mapped[str | None] = mapped_column(sa.String(200))
    scope: Mapped[str | None] = mapped_column(sa.Text)
    industry_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("industries.id", ondelete="SET NULL"))
    featured: Mapped[bool] = mapped_column(sa.Boolean, server_default=sa.text("false"))
    sort_order: Mapped[int] = mapped_column(sa.Integer, server_default=sa.text("0"))
    seo_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("seo_meta.id", ondelete="SET NULL"))
    status: Mapped[ContentStatus] = mapped_column(str_enum(ContentStatus, "status"), server_default=sa.text("'draft'"))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())
    # The client agreed to be named; the website shows client_name only then.
    client_permission: Mapped[bool] = mapped_column(sa.Boolean, server_default=sa.text("false"))
    area_sqft: Mapped[int | None] = mapped_column(sa.Integer)
    # e.g. "6 weeks"
    duration: Mapped[str | None] = mapped_column(sa.String(100))
    before_image_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("media.id", ondelete="SET NULL"))
    video_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("media.id", ondelete="SET NULL"))
    video_url: Mapped[str | None] = mapped_column(sa.String(500))

    before_image: Mapped["Media | None"] = relationship(foreign_keys=[before_image_id], lazy="raise")
    industry: Mapped["Industry | None"] = relationship(foreign_keys=[industry_id], lazy="raise")
    seo: Mapped["SeoMeta | None"] = relationship(foreign_keys=[seo_id], lazy="raise")
    video: Mapped["Media | None"] = relationship(foreign_keys=[video_id], lazy="raise")
    services: Mapped[list["Service"]] = relationship(secondary=project_services, lazy="raise")
    products: Mapped[list["Product"]] = relationship(secondary=project_products, lazy="raise")
    categories: Mapped[list["Category"]] = relationship(secondary=project_categories, lazy="raise")
    gallery: Mapped[list["Media"]] = relationship(secondary=project_media, order_by=project_media.c.sort_order, lazy="raise")


class RateLimitBucket(Base):
    """Fixed-window counter, e.g. key 'login:ip:1.2.3.4' per minute.
    Incremented with one INSERT ... ON CONFLICT; old windows are purged by a job."""

    __tablename__ = "rate_limit_buckets"
    __table_args__ = (
        sa.Index("ix_rate_limit_buckets_window_start", "window_start"),
    )

    key: Mapped[str] = mapped_column(sa.String(200), primary_key=True)
    window_start: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), primary_key=True)
    count: Mapped[int] = mapped_column(sa.Integer, server_default=sa.text("0"))


class Redirect(Base):
    """Old URL to new URL. Checked when a page is not found (not on every request)."""

    __tablename__ = "redirects"
    __table_args__ = (
        sa.UniqueConstraint("from_path", name="uq_redirects_from_path"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    from_path: Mapped[str] = mapped_column(sa.String(1024))
    to_path: Mapped[str] = mapped_column(sa.String(1024))
    code: Mapped[int] = mapped_column(sa.SmallInteger, server_default=sa.text("301"))
    hits: Mapped[int] = mapped_column(sa.Integer, server_default=sa.text("0"))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())


class Refund(Base):
    __tablename__ = "refunds"
    __table_args__ = (
        sa.UniqueConstraint("gateway_refund_id", name="uq_refunds_gateway_refund_id"),
        sa.Index("ix_refunds_payment_id", "payment_id"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    payment_id: Mapped[int] = mapped_column(sa.BigInteger, sa.ForeignKey("payments.id", ondelete="RESTRICT"))
    amount_paise: Mapped[int] = mapped_column(sa.BigInteger)
    reason: Mapped[str | None] = mapped_column(sa.Text)
    gateway_refund_id: Mapped[str | None] = mapped_column(sa.String(100))
    status: Mapped[RefundStatus] = mapped_column(str_enum(RefundStatus, "status"), server_default=sa.text("'pending'"))
    created_by_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("users.id", ondelete="SET NULL"))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())


class Role(Base):
    __tablename__ = "roles"
    __table_args__ = (
        sa.UniqueConstraint("slug", name="uq_roles_slug"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    slug: Mapped[str] = mapped_column(sa.String(50))
    name: Mapped[str] = mapped_column(sa.String(100))
    permissions: Mapped[list[str]] = mapped_column(pg.ARRAY(sa.String(64)), server_default=sa.text("'{}'"))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())


class SeoMeta(Base):
    __tablename__ = "seo_meta"

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    title: Mapped[str | None] = mapped_column(sa.String(70))
    description: Mapped[str | None] = mapped_column(sa.Text)
    og_image_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("media.id", ondelete="SET NULL"))
    canonical: Mapped[str | None] = mapped_column(sa.String(1024))
    noindex: Mapped[bool] = mapped_column(sa.Boolean, server_default=sa.text("false"))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())

    og_image: Mapped["Media | None"] = relationship(foreign_keys=[og_image_id], lazy="raise")


class Service(Base):
    """A build type we design, supply and install, e.g. Artificial turf."""

    __tablename__ = "services"
    __table_args__ = (
        sa.UniqueConstraint("slug", name="uq_services_slug"),
        sa.Index("ix_services_status", "status"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    name: Mapped[str] = mapped_column(sa.String(120))
    slug: Mapped[str] = mapped_column(sa.String(120))
    group: Mapped[ServiceGroup] = mapped_column(str_enum(ServiceGroup, "group"))
    summary: Mapped[str | None] = mapped_column(sa.Text)
    intro: Mapped[str | None] = mapped_column(sa.Text)
    hero_image_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("media.id", ondelete="SET NULL"))
    surface_options: Mapped[list[Any]] = mapped_column(pg.JSONB, server_default=sa.text("'[]'::jsonb"))
    process: Mapped[list[Any]] = mapped_column(pg.JSONB, server_default=sa.text("'[]'::jsonb"))
    sort_order: Mapped[int] = mapped_column(sa.Integer, server_default=sa.text("0"))
    seo_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("seo_meta.id", ondelete="SET NULL"))
    status: Mapped[ContentStatus] = mapped_column(str_enum(ContentStatus, "status"), server_default=sa.text("'draft'"))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())
    brochure_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("media.id", ondelete="SET NULL"))
    # uploaded installation video
    video_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("media.id", ondelete="SET NULL"))
    # or a YouTube link
    video_url: Mapped[str | None] = mapped_column(sa.String(500))

    brochure: Mapped["Media | None"] = relationship(foreign_keys=[brochure_id], lazy="raise")
    hero_image: Mapped["Media | None"] = relationship(foreign_keys=[hero_image_id], lazy="raise")
    seo: Mapped["SeoMeta | None"] = relationship(foreign_keys=[seo_id], lazy="raise")
    video: Mapped["Media | None"] = relationship(foreign_keys=[video_id], lazy="raise")
    products: Mapped[list["Product"]] = relationship(secondary=service_products, back_populates="services", lazy="raise")
    gallery: Mapped[list["Media"]] = relationship(secondary=service_media, order_by=service_media.c.sort_order, lazy="raise")
    applications: Mapped[list["Media"]] = relationship(secondary=service_applications, order_by=service_applications.c.sort_order, lazy="raise")


class ShopCategory(Base):
    __tablename__ = "shop_categories"
    __table_args__ = (
        sa.UniqueConstraint("slug", name="uq_shop_categories_slug"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    name: Mapped[str] = mapped_column(sa.String(120))
    slug: Mapped[str] = mapped_column(sa.String(120))
    summary: Mapped[str | None] = mapped_column(sa.Text)
    sort_order: Mapped[int] = mapped_column(sa.Integer, server_default=sa.text("0"))
    seo_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("seo_meta.id", ondelete="SET NULL"))
    status: Mapped[ContentStatus] = mapped_column(str_enum(ContentStatus, "status"), server_default=sa.text("'draft'"))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())


class ShopProductVariant(Base):
    """A buyable unit (e.g. T-shirt size M). `reserved` is stock held for unpaid
    orders, so two customers can't pay for the last item."""

    __tablename__ = "shop_product_variants"
    __table_args__ = (
        sa.UniqueConstraint("sku", name="uq_shop_product_variants_sku"),
        sa.Index("ix_shop_product_variants_shop_product_id", "shop_product_id"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    shop_product_id: Mapped[int] = mapped_column(sa.BigInteger, sa.ForeignKey("shop_products.id", ondelete="CASCADE"))
    sku: Mapped[str] = mapped_column(sa.String(64))
    # "M", "Gold, 12 inch", "Default"
    label: Mapped[str] = mapped_column(sa.String(100))
    options: Mapped[dict[str, Any]] = mapped_column(pg.JSONB, server_default=sa.text("'{}'::jsonb"))
    # overrides the product price
    price_paise: Mapped[int | None] = mapped_column(sa.BigInteger)
    stock: Mapped[int] = mapped_column(sa.Integer, server_default=sa.text("0"))
    reserved: Mapped[int] = mapped_column(sa.Integer, server_default=sa.text("0"))
    sort_order: Mapped[int] = mapped_column(sa.Integer, server_default=sa.text("0"))
    is_active: Mapped[bool] = mapped_column(sa.Boolean, server_default=sa.text("true"))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())

    product: Mapped["ShopProduct"] = relationship(back_populates="variants", foreign_keys=[shop_product_id], lazy="raise")


class ShopProduct(Base):
    __tablename__ = "shop_products"
    __table_args__ = (
        sa.UniqueConstraint("sku", name="uq_shop_products_sku"),
        sa.UniqueConstraint("slug", name="uq_shop_products_slug"),
        sa.Index("ix_shop_products_shop_category_id", "shop_category_id"),
        sa.Index("ix_shop_products_status", "status"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    sku: Mapped[str] = mapped_column(sa.String(64))
    name: Mapped[str] = mapped_column(sa.String(200))
    slug: Mapped[str] = mapped_column(sa.String(200))
    shop_category_id: Mapped[int] = mapped_column(sa.BigInteger, sa.ForeignKey("shop_categories.id", ondelete="RESTRICT"))
    description: Mapped[str | None] = mapped_column(sa.Text)
    price_paise: Mapped[int] = mapped_column(sa.BigInteger)
    mrp_paise: Mapped[int | None] = mapped_column(sa.BigInteger)
    # TODO(client): GST rate / HSN code and shipping rules are still to confirm.
    hsn_code: Mapped[str | None] = mapped_column(sa.String(8))
    gst_rate: Mapped[Decimal | None] = mapped_column(sa.Numeric(5, 2))
    seo_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("seo_meta.id", ondelete="SET NULL"))
    status: Mapped[ContentStatus] = mapped_column(str_enum(ContentStatus, "status"), server_default=sa.text("'draft'"))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())

    variants: Mapped[list["ShopProductVariant"]] = relationship(back_populates="product", foreign_keys="ShopProductVariant.shop_product_id", order_by="ShopProductVariant.sort_order", lazy="raise")


class SiteSettings(Base):
    """One row (id = 1): contact details, social links, stats and page text that the
    whole site uses. Empty values show a TODO(content) marker on the website."""

    __tablename__ = "site_settings"

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    # Brand
    logo_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("media.id", ondelete="SET NULL"))
    logo_dark_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("media.id", ondelete="SET NULL"))
    # Contact
    phone: Mapped[str | None] = mapped_column(sa.String(30))
    # digits with country code
    whatsapp: Mapped[str | None] = mapped_column(sa.String(20))
    email: Mapped[str | None] = mapped_column(sa.String(254))
    address: Mapped[str | None] = mapped_column(sa.Text)
    hours: Mapped[str | None] = mapped_column(sa.String(200))
    # Google Maps embed link
    map_url: Mapped[str | None] = mapped_column(sa.String(2048))
    gstin: Mapped[str | None] = mapped_column(sa.String(15))
    # Social
    facebook_url: Mapped[str | None] = mapped_column(sa.String(500))
    instagram_url: Mapped[str | None] = mapped_column(sa.String(500))
    linkedin_url: Mapped[str | None] = mapped_column(sa.String(500))
    youtube_url: Mapped[str | None] = mapped_column(sa.String(500))
    x_url: Mapped[str | None] = mapped_column(sa.String(500))
    # Stats and promises
    year_established: Mapped[int | None] = mapped_column(sa.SmallInteger)
    projects_completed: Mapped[int | None] = mapped_column(sa.Integer)
    states_covered: Mapped[int | None] = mapped_column(sa.SmallInteger)
    google_rating: Mapped[Decimal | None] = mapped_column(sa.Numeric(2, 1))
    google_review_count: Mapped[int | None] = mapped_column(sa.Integer)
    google_reviews_url: Mapped[str | None] = mapped_column(sa.String(1000))
    free_site_visit_cities: Mapped[str | None] = mapped_column(sa.Text)
    response_time: Mapped[str | None] = mapped_column(sa.String(200))
    warranty: Mapped[str | None] = mapped_column(sa.Text)
    # Home page
    home_hero_image_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("media.id", ondelete="SET NULL"))
    # About page
    about_hero_image_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("media.id", ondelete="SET NULL"))
    about_intro: Mapped[str | None] = mapped_column(sa.Text)
    vision: Mapped[str | None] = mapped_column(sa.Text)
    mission: Mapped[str | None] = mapped_column(sa.Text)
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())

    about_hero_image: Mapped["Media | None"] = relationship(foreign_keys=[about_hero_image_id], lazy="raise")
    home_hero_image: Mapped["Media | None"] = relationship(foreign_keys=[home_hero_image_id], lazy="raise")
    logo_dark: Mapped["Media | None"] = relationship(foreign_keys=[logo_dark_id], lazy="raise")
    logo: Mapped["Media | None"] = relationship(foreign_keys=[logo_id], lazy="raise")


class Testimonial(Base):
    """A client quote. Shown on the home page, and on its project or industry page."""

    __tablename__ = "testimonials"
    __table_args__ = (
        sa.Index("ix_testimonials_industry_id", "industry_id"),
        sa.Index("ix_testimonials_project_id", "project_id"),
        sa.Index("ix_testimonials_status", "status"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    name: Mapped[str] = mapped_column(sa.String(120))
    # e.g. Principal
    role: Mapped[str | None] = mapped_column(sa.String(120))
    organisation: Mapped[str | None] = mapped_column(sa.String(200))
    quote: Mapped[str] = mapped_column(sa.Text)
    rating: Mapped[int | None] = mapped_column(sa.SmallInteger)
    photo_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("media.id", ondelete="SET NULL"))
    project_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("projects.id", ondelete="SET NULL"))
    industry_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("industries.id", ondelete="SET NULL"))
    show_on_home: Mapped[bool] = mapped_column(sa.Boolean, server_default=sa.text("false"))
    sort_order: Mapped[int] = mapped_column(sa.Integer, server_default=sa.text("0"))
    status: Mapped[ContentStatus] = mapped_column(str_enum(ContentStatus, "status"), server_default=sa.text("'draft'"))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())

    industry: Mapped["Industry | None"] = relationship(foreign_keys=[industry_id], lazy="raise")
    photo: Mapped["Media | None"] = relationship(foreign_keys=[photo_id], lazy="raise")
    project: Mapped["Project | None"] = relationship(foreign_keys=[project_id], lazy="raise")


class User(Base):
    """An admin team member (not a shop customer)."""

    __tablename__ = "users"
    __table_args__ = (
        sa.UniqueConstraint("email", name="uq_users_email"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    name: Mapped[str] = mapped_column(sa.String(120))
    # stored lowercased
    email: Mapped[str] = mapped_column(sa.String(254))
    password_hash: Mapped[str] = mapped_column(sa.String(255))
    role_id: Mapped[int] = mapped_column(sa.BigInteger, sa.ForeignKey("roles.id", ondelete="RESTRICT"))
    is_active: Mapped[bool] = mapped_column(sa.Boolean, server_default=sa.text("true"))
    last_login_at: Mapped[datetime | None] = mapped_column(sa.DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
    updated_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"), onupdate=sa.func.now())

    role: Mapped["Role"] = relationship(foreign_keys=[role_id], lazy="raise")


class VerificationToken(Base):
    """Email OTP and password-reset codes, for a customer or an admin user.
    Only a hash of the code is stored; attempts are capped."""

    __tablename__ = "verification_tokens"
    __table_args__ = (
        sa.Index("ix_verification_tokens_customer_id", "customer_id"),
        sa.Index("ix_verification_tokens_expires_at", "expires_at"),
        sa.Index("ix_verification_tokens_user_id", "user_id"),
    )

    id: Mapped[int] = mapped_column(sa.BigInteger, sa.Identity(), primary_key=True)
    purpose: Mapped[TokenPurpose] = mapped_column(str_enum(TokenPurpose, "purpose"))
    customer_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("customers.id", ondelete="CASCADE"))
    user_id: Mapped[int | None] = mapped_column(sa.BigInteger, sa.ForeignKey("users.id", ondelete="CASCADE"))
    code_hash: Mapped[str] = mapped_column(sa.String(64))
    attempts: Mapped[int] = mapped_column(sa.SmallInteger, server_default=sa.text("0"))
    expires_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True))
    used_at: Mapped[datetime | None] = mapped_column(sa.DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.text("now()"))
