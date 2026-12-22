"""FastAPI entry point. Every route lives under /api, the same path the browser
uses through the Next.js rewrite, so URLs match in both places."""

from fastapi import APIRouter, FastAPI

from app.core.config import get_settings
from app.routers import health

API_PREFIX = "/api"


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title="GoPlay Infra API",
        version=settings.app_version,
        openapi_url=f"{API_PREFIX}/openapi.json" if settings.docs_enabled else None,
        docs_url=f"{API_PREFIX}/docs" if settings.docs_enabled else None,
        redoc_url=None,
    )

    api = APIRouter(prefix=API_PREFIX)
    api.include_router(health.router)
    app.include_router(api)
    return app


app = create_app()
