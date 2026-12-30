from datetime import datetime

from sqlalchemy import DateTime, cast, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.orders.models import PAID_ORDER_STATUSES, Order, OrderStatus

VALID_BUCKETS: frozenset[str] = frozenset({"hour", "day", "month", "year"})
MAX_RECENT_LIMIT = 100


class OrderRepository:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def count_in_window(
        self,
        start_utc: datetime,
        end_utc: datetime,
        status: OrderStatus | None = None,
    ) -> int:
        stmt = select(func.count(Order.id)).where(
            Order.created_at >= start_utc,
            Order.created_at < end_utc,
        )
        if status is not None:
            stmt = stmt.where(Order.status == status)
        result = await self._session.execute(stmt)
        return int(result.scalar_one())

    async def count_by_status(self) -> dict[OrderStatus, int]:
        stmt = select(Order.status, func.count(Order.id)).group_by(Order.status)
        rows = (await self._session.execute(stmt)).all()
        return {status: int(count) for status, count in rows}

    async def sum_paid_sales_paise(self, start_utc: datetime, end_utc: datetime) -> int:
        stmt = select(func.coalesce(func.sum(Order.total_paise), 0)).where(
            Order.status.in_(PAID_ORDER_STATUSES),
            Order.paid_at.is_not(None),
            Order.paid_at >= start_utc,
            Order.paid_at < end_utc,
        )
        result = await self._session.execute(stmt)
        return int(result.scalar_one())

    async def list_recent(self, limit: int) -> list[Order]:
        if not 1 <= limit <= MAX_RECENT_LIMIT:
            raise ValueError(f"limit must be between 1 and {MAX_RECENT_LIMIT}, got {limit}")
        stmt = select(Order).order_by(Order.created_at.desc()).limit(limit)
        return list((await self._session.execute(stmt)).scalars().all())

    async def sum_sales_by_bucket(
        self,
        bucket: str,
        start_utc: datetime,
        end_utc: datetime,
        tz_name: str,
    ) -> dict[datetime, int]:
        if bucket not in VALID_BUCKETS:
            raise ValueError(
                f"bucket must be one of {sorted(VALID_BUCKETS)}, got {bucket!r}"
            )
        local_ts = func.timezone(tz_name, Order.paid_at)
        truncated = func.date_trunc(bucket, local_ts)
        stmt = (
            select(
                cast(truncated, DateTime(timezone=False)).label("bucket"),
                func.coalesce(func.sum(Order.total_paise), 0),
            )
            .where(
                Order.status.in_(PAID_ORDER_STATUSES),
                Order.paid_at.is_not(None),
                Order.paid_at >= start_utc,
                Order.paid_at < end_utc,
            )
            .group_by(truncated)
            .order_by(truncated)
        )
        rows = (await self._session.execute(stmt)).all()
        return {row[0]: int(row[1]) for row in rows}

    async def list_deliveries_in_window(
        self,
        start_utc: datetime,
        end_utc: datetime,
    ) -> list[Order]:
        stmt = select(Order).where(
            Order.dispatch_at >= start_utc,
            Order.dispatch_at < end_utc,
        )
        return list((await self._session.execute(stmt)).scalars().all())
