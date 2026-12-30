from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.db import get_db
from app.core.security import require_admin
from app.core.validation import module_request_validator
from app.modules.dashboard.controller import DashboardController
from app.modules.dashboard.schemas import (
    DashboardCalendarEvent,
    DashboardSnapshotResponse,
    RevenueTrendPoint,
)
from app.modules.dashboard.validator import (
    DashboardCalendarQuery,
    DashboardSnapshotQuery,
    DashboardTrendQuery,
)

router = APIRouter(
    prefix="/admin/dashboard",
    tags=["admin-dashboard"],
    dependencies=[
        Depends(require_admin),
        Depends(module_request_validator("dashboard")),
    ],
)


@router.get("", response_model=DashboardSnapshotResponse)
async def get_dashboard_snapshot(
    db: Annotated[AsyncSession, Depends(get_db)],
    query: Annotated[DashboardSnapshotQuery, Query()],
) -> DashboardSnapshotResponse:
    controller = DashboardController(db)
    return await controller.get_snapshot(query)


@router.get("/trend", response_model=list[RevenueTrendPoint])
async def get_dashboard_trend(
    db: Annotated[AsyncSession, Depends(get_db)],
    query: Annotated[DashboardTrendQuery, Query()],
) -> list[RevenueTrendPoint]:
    controller = DashboardController(db)
    return await controller.get_trend(query)


@router.get("/calendar", response_model=list[DashboardCalendarEvent])
async def get_dashboard_calendar(
    db: Annotated[AsyncSession, Depends(get_db)],
    query: Annotated[DashboardCalendarQuery, Query()],
) -> list[DashboardCalendarEvent]:
    controller = DashboardController(db)
    return await controller.get_calendar(query)
