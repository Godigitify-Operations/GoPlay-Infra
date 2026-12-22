"""Admin: industries (who we build for)."""

from typing import Annotated

from fastapi import APIRouter, Query, Request
from sqlalchemy import or_, select
from sqlalchemy.orm import selectinload

from app.core.deps import Admin, DbSession, require
from app.core.request_meta import client_ip
from app.models import Industry, Media
from app.models.enums import ContentStatus
from app.schemas.catalogue import IndustryIn, IndustryListItem, IndustryOut
from app.schemas.common import Page
from app.services import audit, jobs
from app.services.admin_crud import (
    commit_or_409,
    ensure_exist,
    flush_or_409,
    get_or_404,
    paginate,
    redirect_moved_url,
    save_seo,
    snapshot,
)

router = APIRouter(prefix="/industries", tags=["admin: industries"])
WRITE = require("industries:write")
FIELDS = ("name", "slug", "summary", "needs", "hero_image_id", "sort_order", "status")
DETAIL = (selectinload(Industry.seo), selectinload(Industry.hero_image))


@router.get("", response_model=Page[IndustryListItem], operation_id="adminListIndustries")
async def list_industries(
    _admin: Admin,
    db: DbSession,
    q: str | None = None,
    status_: Annotated[ContentStatus | None, Query(alias="status")] = None,
    page: int = 1,
    page_size: int = 100,
) -> Page[IndustryListItem]:
    stmt = select(Industry).order_by(Industry.sort_order, Industry.name)
    if q:
        stmt = stmt.where(or_(Industry.name.ilike(f"%{q}%"), Industry.slug.ilike(f"%{q}%")))
    if status_:
        stmt = stmt.where(Industry.status == status_)
    rows, total = await paginate(db, stmt, page, page_size)
    return Page(
        items=[IndustryListItem.model_validate(i) for i in rows],
        total=total,
        page=page,
        page_size=min(max(page_size, 1), 100),
    )


@router.get("/{industry_id}", response_model=IndustryOut, operation_id="adminGetIndustry")
async def get_industry(industry_id: int, _admin: Admin, db: DbSession) -> Industry:
    return await get_or_404(db, Industry, industry_id, *DETAIL)


@router.post(
    "",
    response_model=IndustryOut,
    status_code=201,
    operation_id="adminCreateIndustry",
    dependencies=[WRITE],
)
async def create_industry(
    body: IndustryIn, admin: Admin, db: DbSession, request: Request
) -> Industry:
    await ensure_exist(db, Media, [body.hero_image_id, body.seo.og_image_id], "hero_image_id")
    industry = Industry(**body.model_dump(include=set(FIELDS)))
    industry.seo_id = await save_seo(db, None, body.seo)
    db.add(industry)
    await flush_or_409(db)
    audit.record(
        db,
        user_id=admin.id,
        action="create",
        entity="industry",
        entity_id=industry.id,
        changes=audit.diff({}, snapshot(industry, FIELDS)),
        ip=client_ip(request),
    )
    jobs.revalidate(db, jobs.TAG_CATALOGUE, jobs.TAG_REDIRECTS)
    await commit_or_409(db)
    return await get_or_404(db, Industry, industry.id, *DETAIL)


@router.put(
    "/{industry_id}",
    response_model=IndustryOut,
    operation_id="adminUpdateIndustry",
    dependencies=[WRITE],
)
async def update_industry(
    industry_id: int, body: IndustryIn, admin: Admin, db: DbSession, request: Request
) -> Industry:
    industry = await get_or_404(db, Industry, industry_id)
    await ensure_exist(db, Media, [body.hero_image_id, body.seo.og_image_id], "hero_image_id")
    before = snapshot(industry, FIELDS)
    was_published = industry.status == ContentStatus.PUBLISHED
    for field, value in body.model_dump(include=set(FIELDS)).items():
        setattr(industry, field, value)
    industry.seo_id = await save_seo(db, industry.seo_id, body.seo)
    if was_published:
        await redirect_moved_url(
            db, f"/industries/{before['slug']}", f"/industries/{industry.slug}"
        )
    audit.record(
        db,
        user_id=admin.id,
        action="update",
        entity="industry",
        entity_id=industry_id,
        changes=audit.diff(before, snapshot(industry, FIELDS)),
        ip=client_ip(request),
    )
    jobs.revalidate(db, jobs.TAG_CATALOGUE, jobs.TAG_REDIRECTS)
    await commit_or_409(db)
    db.expire_all()
    return await get_or_404(db, Industry, industry_id, *DETAIL)


@router.delete(
    "/{industry_id}", status_code=204, operation_id="adminDeleteIndustry", dependencies=[WRITE]
)
async def delete_industry(industry_id: int, admin: Admin, db: DbSession, request: Request) -> None:
    industry = await get_or_404(db, Industry, industry_id)
    await db.delete(industry)
    audit.record(
        db,
        user_id=admin.id,
        action="delete",
        entity="industry",
        entity_id=industry_id,
        changes=audit.diff(snapshot(industry, FIELDS), {}),
        ip=client_ip(request),
    )
    jobs.revalidate(db, jobs.TAG_CATALOGUE, jobs.TAG_REDIRECTS)
    await commit_or_409(db)
