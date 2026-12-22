from typing import Literal

from fastapi import APIRouter, Response, status
from pydantic import BaseModel
from sqlalchemy import text

from app.core.config import get_settings
from app.db.session import get_db

router = APIRouter(tags=["health"])


class HealthOut(BaseModel):
    status: Literal["ok"]
    version: str
    environment: str


class ReadyOut(BaseModel):
    status: Literal["ok", "unavailable"]
    database: Literal["ok", "unavailable"]


@router.get("/health", response_model=HealthOut, operation_id="getHealth")
async def health() -> HealthOut:
    """Liveness: the process is up. Does not touch the database."""
    settings = get_settings()
    return HealthOut(status="ok", version=settings.app_version, environment=settings.environment)


@router.get(
    "/health/ready",
    response_model=ReadyOut,
    operation_id="getReady",
    responses={503: {"model": ReadyOut}},
)
async def ready(response: Response) -> ReadyOut:
    """Readiness: the API can reach the database. Used by the host before sending traffic."""
    # Not a Depends(get_db): a missing or broken DATABASE_URL must give 503, not 500.
    try:
        async for session in get_db():
            await session.execute(text("SELECT 1"))
    except Exception:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        return ReadyOut(status="unavailable", database="unavailable")
    return ReadyOut(status="ok", database="ok")
