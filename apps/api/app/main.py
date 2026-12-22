"""FastAPI entry point. Every route lives under /api, the same path the browser
uses through the Next.js rewrite, so URLs match in both places."""

from fastapi import APIRouter, Depends, FastAPI

from app.core.config import get_settings
from app.core.deps import same_origin
from app.routers import admin, auth, health, internal, public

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

    # Every write must come from our own site (or carry no Origin, e.g. server calls).
    api = APIRouter(prefix=API_PREFIX, dependencies=[Depends(same_origin)])
    api.include_router(health.router)
    api.include_router(public.router)
    api.include_router(auth.router)
    api.include_router(admin.router)
    api.include_router(internal.router)
    app.include_router(api)
    return app


app = create_app()
