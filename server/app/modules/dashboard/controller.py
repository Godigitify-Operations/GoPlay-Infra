from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.dashboard.schemas import (
    DashboardCalendarEvent,
    DashboardSnapshotResponse,
    RevenueTrendPoint,
)
from app.modules.dashboard.service import DashboardService
from app.modules.dashboard.validator import (
    DashboardCalendarQuery,
    DashboardSnapshotQuery,
    DashboardTrendQuery,
)


class DashboardController:
    def __init__(self, session: AsyncSession) -> None:
        self._service = DashboardService(session)

    async def get_snapshot(
        self,
        query: DashboardSnapshotQuery,
    ) -> DashboardSnapshotResponse:
        return await self._service.get_snapshot(
            trend_range=query.range,
            anchor_date=query.anchor_date,
            month=query.month,
            recent_limit=query.recent_limit,
        )

    async def get_trend(
        self,
        query: DashboardTrendQuery,
    ) -> list[RevenueTrendPoint]:
        return await self._service.get_trend_series(
            trend_range=query.range,
            anchor_date=query.anchor_date,
        )

    async def get_calendar(
        self,
        query: DashboardCalendarQuery,
    ) -> list[DashboardCalendarEvent]:
        return await self._service.get_calendar_events(
            month=query.month,
            anchor_date=query.anchor_date,
        )
