"""All /api/admin/* routes. Every route needs an admin session; writes also need
the CSRF token and the route's permission."""

from fastapi import APIRouter

from app.routers.admin import categories, industries, media, overview, products, projects, services

router = APIRouter(prefix="/admin")
for module in (overview, categories, products, services, industries, projects, media):
    router.include_router(module.router)
