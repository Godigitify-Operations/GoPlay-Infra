"""Admin: editable text pages (about, privacy, terms, ...)."""

from datetime import UTC, datetime
from typing import Annotated, Any

from fastapi import APIRouter, Query, Request
from sqlalchemy import or_, select
from sqlalchemy.orm import selectinload

from app.core.deps import Admin, DbSession, require
from app.core.request_meta import client_ip
from app.models import Media, Page
from app.models.enums import ContentStatus
from app.schemas.common import Page as Paged
from app.schemas.content import PageDetail, PageIn, PageListItem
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

router = APIRouter(prefix="/pages", tags=["admin: pages"])
WRITE = require("pages:write")
FIELDS = ("slug", "title", "blocks", "status")
DETAIL = (selectinload(Page.seo),)


def _apply(page: Page, body: PageIn) -> None:
    data: dict[str, Any] = body.model_dump(include=set(FIELDS))
    for field, value in data.items():
        setattr(page, field, value)
    if page.status == ContentStatus.PUBLISHED and page.published_at is None:
        page.published_at = datetime.now(UTC)


@router.get("", response_model=Paged[PageListItem], operation_id="adminListPages")
async def list_pages(
    _admin: Admin,
    db: DbSession,
    q: str | None = None,
    status_: Annotated[ContentStatus | None, Query(alias="status")] = None,
    page: int = 1,
    page_size: int = 100,
) -> Paged[PageListItem]:
    stmt = select(Page).order_by(Page.title)
    if q:
        stmt = stmt.where(or_(Page.title.ilike(f"%{q}%"), Page.slug.ilike(f"%{q}%")))
    if status_:
        stmt = stmt.where(Page.status == status_)
    rows, total = await paginate(db, stmt, page, page_size)
    return Paged(
        items=[PageListItem.model_validate(p) for p in rows],
        total=total,
        page=max(page, 1),
        page_size=min(max(page_size, 1), 100),
    )


@router.get("/{page_id}", response_model=PageDetail, operation_id="adminGetPage")
async def get_page(page_id: int, _admin: Admin, db: DbSession) -> Page:
    return await get_or_404(db, Page, page_id, *DETAIL)


@router.post(
    "",
    response_model=PageDetail,
    status_code=201,
    operation_id="adminCreatePage",
    dependencies=[WRITE],
)
async def create_page(body: PageIn, admin: Admin, db: DbSession, request: Request) -> Page:
    await ensure_exist(db, Media, [body.seo.og_image_id], "seo.og_image_id")
    page = Page()
    _apply(page, body)
    page.seo_id = await save_seo(db, None, body.seo)
    db.add(page)
    await flush_or_409(db)
    audit.record(
        db,
        user_id=admin.id,
        action="create",
        entity="page",
        entity_id=page.id,
        changes=audit.diff({}, snapshot(page, FIELDS)),
        ip=client_ip(request),
    )
    jobs.revalidate(db, jobs.TAG_CONTENT)
    await commit_or_409(db)
    return await get_or_404(db, Page, page.id, *DETAIL)


@router.put(
    "/{page_id}", response_model=PageDetail, operation_id="adminUpdatePage", dependencies=[WRITE]
)
async def update_page(
    page_id: int, body: PageIn, admin: Admin, db: DbSession, request: Request
) -> Page:
    page = await get_or_404(db, Page, page_id)
    await ensure_exist(db, Media, [body.seo.og_image_id], "seo.og_image_id")
    before = snapshot(page, FIELDS)
    was_published = page.status == ContentStatus.PUBLISHED
    _apply(page, body)
    page.seo_id = await save_seo(db, page.seo_id, body.seo)
    if was_published:
        await redirect_moved_url(db, f"/{before['slug']}", f"/{page.slug}")
    audit.record(
        db,
        user_id=admin.id,
        action="update",
        entity="page",
        entity_id=page_id,
        changes=audit.diff(before, snapshot(page, FIELDS)),
        ip=client_ip(request),
    )
    jobs.revalidate(db, jobs.TAG_CONTENT, jobs.TAG_REDIRECTS)
    await commit_or_409(db)
    db.expire_all()
    return await get_or_404(db, Page, page_id, *DETAIL)


@router.delete("/{page_id}", status_code=204, operation_id="adminDeletePage", dependencies=[WRITE])
async def delete_page(page_id: int, admin: Admin, db: DbSession, request: Request) -> None:
    page = await get_or_404(db, Page, page_id)
    await db.delete(page)
    audit.record(
        db,
        user_id=admin.id,
        action="delete",
        entity="page",
        entity_id=page_id,
        changes=audit.diff(snapshot(page, FIELDS), {}),
        ip=client_ip(request),
    )
    jobs.revalidate(db, jobs.TAG_CONTENT)
    await commit_or_409(db)
