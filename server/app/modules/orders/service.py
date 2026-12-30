from datetime import datetime

from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.orders.models import PAID_ORDER_STATUSES, Order, OrderStatus
from app.modules.orders.repository import OrderRepository

__all__ = ["PAID_ORDER_STATUSES", "OrderService", "OrderStatus"]


class OrderService:
    def __init__(self, session: AsyncSession) -> None:
        self._repo = OrderRepository(session)

    async def count_in_window(self, start_utc: datetime, end_utc: datetime) -> int:
        return await self._repo.count_in_window(start_utc, end_utc)

    async def count_by_status(self) -> dict[OrderStatus, int]:
        return await self._repo.count_by_status()

    async def sum_paid_sales_paise(self, start_utc: datetime, end_utc: datetime) -> int:
        return await self._repo.sum_paid_sales_paise(start_utc, end_utc)

    async def list_recent(self, limit: int) -> list[Order]:
        return await self._repo.list_recent(limit)

    async def sum_sales_by_bucket(
        self,
        bucket: str,
        start_utc: datetime,
        end_utc: datetime,
        tz_name: str,
    ) -> dict[datetime, int]:
        return await self._repo.sum_sales_by_bucket(bucket, start_utc, end_utc, tz_name)

    async def list_deliveries_in_window(
        self,
        start_utc: datetime,
        end_utc: datetime,
    ) -> list[Order]:
        return await self._repo.list_deliveries_in_window(start_utc, end_utc)
