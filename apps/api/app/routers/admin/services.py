"""Admin: services (build types we design, supply and install)."""

from typing import Annotated

from fastapi import APIRouter, Query, Request
from sqlalchemy import or_, select
from sqlalchemy.orm import selectinload

from app.core.deps import Admin, DbSession, require
from app.core.request_meta import client_ip
from app.models import Media, Product, Service
from app.models.catalogue import service_applications, service_media, service_products
from app.models.enums import ContentStatus, ServiceGroup
from app.schemas.catalogue import ServiceIn, ServiceListItem, ServiceOut
from app.schemas.common import Page
from app.services import audit, jobs
from app.services.admin_crud import (
    commit_or_409,
    ensure_exist,
    flush_or_409,
    get_or_404,
    linked_ids,
    paginate,
    redirect_moved_url,
    replace_links,
    save_seo,
    snapshot,
)

router = APIRouter(prefix="/services", tags=["admin: services"])
WRITE = require("services:write")
FIELDS = (
    "name",
    "slug",
    "group",
    "summary",
    "intro",
    "hero_image_id",
    "surface_options",
    "process",
    "brochure_id",
    "video_id",
    "video_url",
    "sort_order",
    "status",
)
DETAIL = (
    selectinload(Service.seo),
    selectinload(Service.hero_image),
    selectinload(Service.gallery),
    selectinload(Service.applications),
    selectinload(Service.brochure),
    selectinload(Service.video),
)


async def _out(db: DbSession, service_id: int) -> ServiceOut:
    db.expire_all()
    service = await get_or_404(db, Service, service_id, *DETAIL)
    product_ids = await linked_ids(db, service_products, "service_id", service_id, "product_id")
    return ServiceOut.model_validate(service).model_copy(update={"product_ids": product_ids})


@router.get("", response_model=Page[ServiceListItem], operation_id="adminListServices")
async def list_services(
    _admin: Admin,
    db: DbSession,
    q: str | None = None,
    group: ServiceGroup | None = None,
    status_: Annotated[ContentStatus | None, Query(alias="status")] = None,
    page: int = 1,
    page_size: int = 100,
) -> Page[ServiceListItem]:
    stmt = select(Service).order_by(Service.sort_order, Service.name)
    if q:
        stmt = stmt.where(or_(Service.name.ilike(f"%{q}%"), Service.slug.ilike(f"%{q}%")))
    if group:
        stmt = stmt.where(Service.group == group)
    if status_:
        stmt = stmt.where(Service.status == status_)
    rows, total = await paginate(db, stmt, page, page_size)
    return Page(
        items=[ServiceListItem.model_validate(s) for s in rows],
        total=total,
        page=page,
        page_size=min(max(page_size, 1), 100),
    )


@router.get("/{service_id}", response_model=ServiceOut, operation_id="adminGetService")
async def get_service(service_id: int, _admin: Admin, db: DbSession) -> ServiceOut:
    return await _out(db, service_id)


async def _validate(db: DbSession, body: ServiceIn) -> None:
    await ensure_exist(db, Media, [body.hero_image_id, body.seo.og_image_id], "hero_image_id")
    await ensure_exist(db, Media, body.gallery_ids, "gallery_ids")
    await ensure_exist(db, Media, body.application_ids, "application_ids")
    await ensure_exist(db, Media, [body.brochure_id, body.video_id], "brochure_id")
    await ensure_exist(db, Product, body.product_ids, "product_ids")


async def _save_links(db: DbSession, service_id: int, body: ServiceIn) -> None:
    await replace_links(db, service_media, "service_id", service_id, "media_id", body.gallery_ids)
    await replace_links(
        db, service_applications, "service_id", service_id, "media_id", body.application_ids
    )
    await replace_links(
        db, service_products, "service_id", service_id, "product_id", body.product_ids
    )


def _values(body: ServiceIn) -> dict[str, object]:
    values = body.model_dump(include=set(FIELDS))
    values["process"] = [step.model_dump() for step in body.process]
    return values


@router.post(
    "",
    response_model=ServiceOut,
    status_code=201,
    operation_id="adminCreateService",
    dependencies=[WRITE],
)
async def create_service(
    body: ServiceIn, admin: Admin, db: DbSession, request: Request
) -> ServiceOut:
    await _validate(db, body)
    service = Service(**_values(body))
    service.seo_id = await save_seo(db, None, body.seo)
    db.add(service)
    await flush_or_409(db)
    await _save_links(db, service.id, body)
    audit.record(
        db,
        user_id=admin.id,
        action="create",
        entity="service",
        entity_id=service.id,
        changes=audit.diff({}, snapshot(service, FIELDS)),
        ip=client_ip(request),
    )
    jobs.revalidate(db, jobs.TAG_CATALOGUE, jobs.TAG_REDIRECTS)
    await commit_or_409(db)
    return await _out(db, service.id)


@router.put(
    "/{service_id}",
    response_model=ServiceOut,
    operation_id="adminUpdateService",
    dependencies=[WRITE],
)
async def update_service(
    service_id: int, body: ServiceIn, admin: Admin, db: DbSession, request: Request
) -> ServiceOut:
    service = await get_or_404(db, Service, service_id)
    await _validate(db, body)
    before = snapshot(service, FIELDS)
    was_published = service.status == ContentStatus.PUBLISHED
    for field, value in _values(body).items():
        setattr(service, field, value)
    service.seo_id = await save_seo(db, service.seo_id, body.seo)
    await _save_links(db, service_id, body)
    if was_published:
        await redirect_moved_url(db, f"/services/{before['slug']}", f"/services/{service.slug}")
    audit.record(
        db,
        user_id=admin.id,
        action="update",
        entity="service",
        entity_id=service_id,
        changes=audit.diff(before, snapshot(service, FIELDS)),
        ip=client_ip(request),
    )
    jobs.revalidate(db, jobs.TAG_CATALOGUE, jobs.TAG_REDIRECTS)
    await commit_or_409(db)
    return await _out(db, service_id)


@router.delete(
    "/{service_id}", status_code=204, operation_id="adminDeleteService", dependencies=[WRITE]
)
async def delete_service(service_id: int, admin: Admin, db: DbSession, request: Request) -> None:
    service = await get_or_404(db, Service, service_id)
    await db.delete(service)
    audit.record(
        db,
        user_id=admin.id,
        action="delete",
        entity="service",
        entity_id=service_id,
        changes=audit.diff(snapshot(service, FIELDS), {}),
        ip=client_ip(request),
    )
    jobs.revalidate(db, jobs.TAG_CATALOGUE, jobs.TAG_REDIRECTS)
    await commit_or_409(db)
