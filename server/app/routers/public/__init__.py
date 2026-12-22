"""Public website API: /api/public/*. No login; published content only."""

from fastapi import APIRouter

from app.routers.public import catalogue, content, enquiries, site

router = APIRouter(prefix="/public")
for module in (catalogue, content, enquiries, site):
    router.include_router(module.router)
