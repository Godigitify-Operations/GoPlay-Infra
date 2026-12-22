from typing import Literal

from fastapi import APIRouter
from pydantic import BaseModel

from app.core.config import get_settings

router = APIRouter(tags=["health"])


class HealthOut(BaseModel):
    status: Literal["ok"]
    version: str
    environment: str


@router.get("/health", response_model=HealthOut, operation_id="getHealth")
async def health() -> HealthOut:
    """Liveness check used by Docker, the host and uptime monitors."""
    settings = get_settings()
    return HealthOut(status="ok", version=settings.app_version, environment=settings.environment)
