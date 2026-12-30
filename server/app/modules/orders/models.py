from datetime import datetime
from enum import StrEnum

from sqlalchemy import BigInteger, CheckConstraint, DateTime, Enum, Index, String
from sqlalchemy.orm import Mapped, mapped_column

from app.core.db import Base, TimestampMixin, UUIDPrimaryKeyMixin


class OrderStatus(StrEnum):
    PENDING_PAYMENT = "pending_payment"
    PAID = "paid"
    PACKED = "packed"
    SHIPPED = "shipped"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"
    RETURN_REQUESTED = "return_requested"
    REFUNDED = "refunded"


PAID_ORDER_STATUSES: tuple[OrderStatus, ...] = (
    OrderStatus.PAID,
    OrderStatus.PACKED,
    OrderStatus.SHIPPED,
    OrderStatus.DELIVERED,
)

_PAID_STATUS_SQL_LIST = ", ".join(f"'{status.value}'" for status in PAID_ORDER_STATUSES)
_DISPATCHED_STATUS_SQL_LIST = ", ".join(
    f"'{status.value}'" for status in (OrderStatus.SHIPPED, OrderStatus.DELIVERED)
)

ALLOWED_ORDER_STATUS_TRANSITIONS: dict[OrderStatus, frozenset[OrderStatus]] = {
    OrderStatus.PENDING_PAYMENT: frozenset({OrderStatus.PAID, OrderStatus.CANCELLED}),
    OrderStatus.PAID: frozenset(
        {OrderStatus.PACKED, OrderStatus.CANCELLED, OrderStatus.REFUNDED}
    ),
    OrderStatus.PACKED: frozenset(
        {OrderStatus.SHIPPED, OrderStatus.CANCELLED, OrderStatus.REFUNDED}
    ),
    OrderStatus.SHIPPED: frozenset(
        {OrderStatus.DELIVERED, OrderStatus.RETURN_REQUESTED}
    ),
    OrderStatus.DELIVERED: frozenset(
        {OrderStatus.RETURN_REQUESTED, OrderStatus.REFUNDED}
    ),
    OrderStatus.CANCELLED: frozenset(),
    OrderStatus.RETURN_REQUESTED: frozenset(
        {OrderStatus.DELIVERED, OrderStatus.REFUNDED}
    ),
    OrderStatus.REFUNDED: frozenset(),
}


class Order(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "orders"
    __table_args__ = (
        CheckConstraint("total_paise >= 0", name="ck_orders_total_paise_non_negative"),
        CheckConstraint(
            f"status NOT IN ({_PAID_STATUS_SQL_LIST}) OR paid_at IS NOT NULL",
            name="ck_orders_paid_status_requires_paid_at",
        ),
        CheckConstraint(
            f"status NOT IN ({_DISPATCHED_STATUS_SQL_LIST}) OR dispatch_at IS NOT NULL",
            name="ck_orders_dispatched_status_requires_dispatch_at",
        ),
        CheckConstraint(
            "paid_at IS NULL OR paid_at >= created_at",
            name="ck_orders_paid_at_after_created_at",
        ),
        CheckConstraint(
            "dispatch_at IS NULL OR dispatch_at >= created_at",
            name="ck_orders_dispatch_at_after_created_at",
        ),
        CheckConstraint(
            "dispatch_at IS NULL OR paid_at IS NULL OR dispatch_at >= paid_at",
            name="ck_orders_dispatch_at_after_paid_at",
        ),
        CheckConstraint(
            "status != 'refunded' OR paid_at IS NOT NULL",
            name="ck_orders_refunded_status_requires_paid_at",
        ),
        Index("ix_orders_status", "status"),
        Index("ix_orders_created_at_desc", "created_at"),
        Index("ix_orders_paid_at", "paid_at"),
        Index("ix_orders_dispatch_at", "dispatch_at"),
    )

    order_no: Mapped[str] = mapped_column(String(32), unique=True, nullable=False)
    customer_name: Mapped[str] = mapped_column(String(160), nullable=False)
    total_paise: Mapped[int] = mapped_column(BigInteger, nullable=False)

    status: Mapped[OrderStatus] = mapped_column(
        Enum(OrderStatus, name="order_status", values_callable=lambda e: [m.value for m in e]),
        nullable=False,
        default=OrderStatus.PENDING_PAYMENT,
    )

    paid_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    dispatch_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    def transition_status(self, new_status: OrderStatus, at: datetime) -> None:
        if new_status not in ALLOWED_ORDER_STATUS_TRANSITIONS[self.status]:
            raise ValueError(
                f"invalid order status transition: {self.status.value} -> {new_status.value}"
            )

        if new_status in PAID_ORDER_STATUSES and self.paid_at is None:
            self.paid_at = at
        if new_status == OrderStatus.SHIPPED and self.dispatch_at is None:
            self.dispatch_at = at
        self.status = new_status
        self.updated_at = at
