"""Online shop: categories, products with variants, cart, orders, payments, refunds.

Money is stored as whole paise (BigInteger), never as floats: Rs 499.00 = 49900.
Stock lives on variants: every product has at least one (a "Default" variant
when it has no sizes).
"""

from datetime import datetime
from decimal import Decimal
from typing import Any

from sqlalchemy import (
    BigInteger,
    CheckConstraint,
    ForeignKey,
    Integer,
    Numeric,
    Sequence,
    String,
    Table,
    Text,
    UniqueConstraint,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, BigInt, CreatedAt, IntPk, TimestampMixin, str_enum
from app.models.catalogue import _link
from app.models.enums import ContentStatus, OrderStatus, PaymentStatus, RefundStatus

# Numbers for GP-ORD-0001.
order_no_seq = Sequence("order_no_seq", metadata=Base.metadata)

shop_product_media: Table = _link("shop_product_media", "shop_product", "media", ordered=True)


class ShopCategory(TimestampMixin, Base):
    __tablename__ = "shop_categories"

    id: Mapped[IntPk]
    name: Mapped[str] = mapped_column(String(120))
    slug: Mapped[str] = mapped_column(String(120), unique=True)
    summary: Mapped[str | None] = mapped_column(Text)
    sort_order: Mapped[int] = mapped_column(Integer, server_default=text("0"))
    seo_id: Mapped[BigInt | None] = mapped_column(ForeignKey("seo_meta.id", ondelete="SET NULL"))
    status: Mapped[ContentStatus] = mapped_column(
        str_enum(ContentStatus, "status"), server_default=ContentStatus.DRAFT.value
    )


class ShopProduct(TimestampMixin, Base):
    __tablename__ = "shop_products"
    __table_args__ = (
        CheckConstraint("price_paise >= 0", name="price"),
        CheckConstraint("mrp_paise IS NULL OR mrp_paise >= price_paise", name="mrp"),
    )

    id: Mapped[IntPk]
    sku: Mapped[str] = mapped_column(String(64), unique=True)
    name: Mapped[str] = mapped_column(String(200))
    slug: Mapped[str] = mapped_column(String(200), unique=True)
    shop_category_id: Mapped[BigInt] = mapped_column(
        ForeignKey("shop_categories.id", ondelete="RESTRICT"), index=True
    )
    description: Mapped[str | None] = mapped_column(Text)
    price_paise: Mapped[int] = mapped_column(BigInteger)
    mrp_paise: Mapped[int | None] = mapped_column(BigInteger)
    # TODO(client): GST rate / HSN code and shipping rules are still to confirm.
    hsn_code: Mapped[str | None] = mapped_column(String(8))
    gst_rate: Mapped[Decimal | None] = mapped_column(Numeric(5, 2))
    seo_id: Mapped[BigInt | None] = mapped_column(ForeignKey("seo_meta.id", ondelete="SET NULL"))
    status: Mapped[ContentStatus] = mapped_column(
        str_enum(ContentStatus, "status"), server_default=ContentStatus.DRAFT.value, index=True
    )

    variants: Mapped[list["ShopProductVariant"]] = relationship(
        back_populates="product", order_by="ShopProductVariant.sort_order", lazy="raise"
    )


class ShopProductVariant(TimestampMixin, Base):
    """A buyable unit (e.g. T-shirt size M). `reserved` is stock held for unpaid
    orders, so two customers can't pay for the last item."""

    __tablename__ = "shop_product_variants"
    __table_args__ = (
        CheckConstraint("stock >= 0", name="stock"),
        CheckConstraint("reserved >= 0 AND reserved <= stock", name="reserved"),
        CheckConstraint("price_paise IS NULL OR price_paise >= 0", name="price"),
    )

    id: Mapped[IntPk]
    shop_product_id: Mapped[BigInt] = mapped_column(
        ForeignKey("shop_products.id", ondelete="CASCADE"), index=True
    )
    sku: Mapped[str] = mapped_column(String(64), unique=True)
    label: Mapped[str] = mapped_column(String(100))  # "M", "Gold, 12 inch", "Default"
    options: Mapped[dict[str, Any]] = mapped_column(server_default=text("'{}'::jsonb"))
    price_paise: Mapped[int | None] = mapped_column(BigInteger)  # overrides the product price
    stock: Mapped[int] = mapped_column(Integer, server_default=text("0"))
    reserved: Mapped[int] = mapped_column(Integer, server_default=text("0"))
    sort_order: Mapped[int] = mapped_column(Integer, server_default=text("0"))
    is_active: Mapped[bool] = mapped_column(server_default=text("true"))

    product: Mapped[ShopProduct] = relationship(back_populates="variants", lazy="raise")


class Cart(TimestampMixin, Base):
    """One cart per customer, saved in the database."""

    __tablename__ = "carts"

    id: Mapped[IntPk]
    customer_id: Mapped[BigInt] = mapped_column(
        ForeignKey("customers.id", ondelete="CASCADE"), unique=True
    )

    items: Mapped[list["CartItem"]] = relationship(
        back_populates="cart", order_by="CartItem.id", lazy="raise"
    )


class CartItem(TimestampMixin, Base):
    __tablename__ = "cart_items"
    __table_args__ = (
        UniqueConstraint("cart_id", "variant_id"),
        CheckConstraint("qty BETWEEN 1 AND 99", name="qty"),
    )

    id: Mapped[IntPk]
    cart_id: Mapped[BigInt] = mapped_column(ForeignKey("carts.id", ondelete="CASCADE"))
    variant_id: Mapped[BigInt] = mapped_column(
        ForeignKey("shop_product_variants.id", ondelete="CASCADE"), index=True
    )
    qty: Mapped[int] = mapped_column(Integer)

    cart: Mapped[Cart] = relationship(back_populates="items", lazy="raise")


class Order(TimestampMixin, Base):
    __tablename__ = "orders"
    __table_args__ = (
        CheckConstraint("total_paise = subtotal_paise + shipping_paise + tax_paise", name="total"),
        CheckConstraint(
            "subtotal_paise >= 0 AND shipping_paise >= 0 AND tax_paise >= 0", name="amounts"
        ),
    )

    id: Mapped[IntPk]
    order_no: Mapped[str] = mapped_column(String(20), unique=True)
    customer_id: Mapped[BigInt] = mapped_column(
        ForeignKey("customers.id", ondelete="RESTRICT"), index=True
    )
    address_snapshot: Mapped[dict[str, Any]]
    subtotal_paise: Mapped[int] = mapped_column(BigInteger)
    shipping_paise: Mapped[int] = mapped_column(BigInteger, server_default=text("0"))
    tax_paise: Mapped[int] = mapped_column(BigInteger, server_default=text("0"))
    total_paise: Mapped[int] = mapped_column(BigInteger)
    currency: Mapped[str] = mapped_column(String(3), server_default=text("'INR'"))
    status: Mapped[OrderStatus] = mapped_column(
        str_enum(OrderStatus, "status"),
        server_default=OrderStatus.PENDING_PAYMENT.value,
        index=True,
    )
    # Stock stays reserved until then; a job cancels unpaid orders after it.
    reserved_until: Mapped[datetime | None] = mapped_column(index=True)
    courier: Mapped[str | None] = mapped_column(String(100))
    tracking_no: Mapped[str | None] = mapped_column(String(100))
    notes: Mapped[str | None] = mapped_column(Text)

    items: Mapped[list["OrderItem"]] = relationship(
        back_populates="order", order_by="OrderItem.id", lazy="raise"
    )
    payments: Mapped[list["Payment"]] = relationship(
        back_populates="order", order_by="Payment.id", lazy="raise"
    )


class OrderItem(Base):
    """A line in an order. Name, variant and price are copied at order time,
    so later product edits don't change past orders."""

    __tablename__ = "order_items"
    __table_args__ = (CheckConstraint("qty >= 1", name="qty"),)

    id: Mapped[IntPk]
    order_id: Mapped[BigInt] = mapped_column(
        ForeignKey("orders.id", ondelete="CASCADE"), index=True
    )
    variant_id: Mapped[BigInt | None] = mapped_column(
        ForeignKey("shop_product_variants.id", ondelete="SET NULL")
    )
    sku: Mapped[str] = mapped_column(String(64))
    name: Mapped[str] = mapped_column(String(200))
    variant_label: Mapped[str] = mapped_column(String(100))
    unit_price_paise: Mapped[int] = mapped_column(BigInteger)
    qty: Mapped[int] = mapped_column(Integer)
    line_total_paise: Mapped[int] = mapped_column(BigInteger)

    order: Mapped[Order] = relationship(back_populates="items", lazy="raise")


class OrderStatusHistory(Base):
    __tablename__ = "order_status_history"

    id: Mapped[IntPk]
    order_id: Mapped[BigInt] = mapped_column(
        ForeignKey("orders.id", ondelete="CASCADE"), index=True
    )
    from_status: Mapped[OrderStatus | None] = mapped_column(str_enum(OrderStatus, "from_status"))
    to_status: Mapped[OrderStatus] = mapped_column(str_enum(OrderStatus, "to_status"))
    user_id: Mapped[BigInt | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"))
    note: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[CreatedAt]


class Payment(TimestampMixin, Base):
    """One payment attempt with the gateway. Card data never reaches us."""

    __tablename__ = "payments"

    id: Mapped[IntPk]
    order_id: Mapped[BigInt] = mapped_column(
        ForeignKey("orders.id", ondelete="RESTRICT"), index=True
    )
    gateway: Mapped[str] = mapped_column(String(30))
    gateway_order_id: Mapped[str] = mapped_column(String(100), unique=True)
    gateway_payment_id: Mapped[str | None] = mapped_column(String(100), unique=True)
    amount_paise: Mapped[int] = mapped_column(BigInteger)
    status: Mapped[PaymentStatus] = mapped_column(
        str_enum(PaymentStatus, "status"), server_default=PaymentStatus.CREATED.value
    )
    verified_at: Mapped[datetime | None]

    order: Mapped[Order] = relationship(back_populates="payments", lazy="raise")


class PaymentEvent(Base):
    """Every gateway webhook, stored once. The unique (gateway, event_id) makes a
    repeated webhook a no-op, so stock and emails are never processed twice."""

    __tablename__ = "payment_events"
    __table_args__ = (UniqueConstraint("gateway", "event_id"),)

    id: Mapped[IntPk]
    gateway: Mapped[str] = mapped_column(String(30))
    event_id: Mapped[str] = mapped_column(String(100))
    event_type: Mapped[str] = mapped_column(String(100))
    payment_id: Mapped[BigInt | None] = mapped_column(
        ForeignKey("payments.id", ondelete="SET NULL"), index=True
    )
    payload: Mapped[dict[str, Any]]
    received_at: Mapped[CreatedAt]
    processed_at: Mapped[datetime | None]


class Refund(TimestampMixin, Base):
    __tablename__ = "refunds"
    __table_args__ = (CheckConstraint("amount_paise > 0", name="amount"),)

    id: Mapped[IntPk]
    payment_id: Mapped[BigInt] = mapped_column(
        ForeignKey("payments.id", ondelete="RESTRICT"), index=True
    )
    amount_paise: Mapped[int] = mapped_column(BigInteger)
    reason: Mapped[str | None] = mapped_column(Text)
    gateway_refund_id: Mapped[str | None] = mapped_column(String(100), unique=True)
    status: Mapped[RefundStatus] = mapped_column(
        str_enum(RefundStatus, "status"), server_default=RefundStatus.PENDING.value
    )
    created_by_id: Mapped[BigInt | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL")
    )
