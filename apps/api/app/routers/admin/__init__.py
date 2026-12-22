"""All /api/admin/* routes. Every route needs an admin session; writes also need
the CSRF token and the route's permission."""

from fastapi import APIRouter

from app.routers.admin import (
    categories,
    enquiries,
    faqs,
    industries,
    media,
    overview,
    pages,
    products,
    projects,
    redirects,
    services,
    site,
)

router = APIRouter(prefix="/admin")
for module in (
    overview,
    categories,
    products,
    services,
    industries,
    projects,
    media,
    enquiries,
    faqs,
    pages,
    redirects,
    site,
):
    router.include_router(module.router)
router.include_router(enquiries.users_router)
