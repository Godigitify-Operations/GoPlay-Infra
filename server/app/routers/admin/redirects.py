"""Admin: old URL → new URL redirects (also created automatically when a slug changes)."""

from fastapi import APIRouter, Request
from sqlalchemy import or_, select

from app.core.deps import Admin, DbSession, require
from app.core.request_meta import client_ip
from app.schemas.common import Page
from app.schemas.content import RedirectDetail, RedirectIn
from app.services import audit, jobs
from app.services.admin_crud import commit_or_409, flush_or_409, get_or_404, paginate, snapshot
from prisma.models import Redirect

router = APIRouter(prefix="/redirects", tags=["admin: redirects"])
WRITE = require("redirects:write")
FIELDS = ("from_path", "to_path", "code")


@router.get("", response_model=Page[RedirectDetail], operation_id="adminListRedirects")
async def list_redirects(
    _admin: Admin, db: DbSession, q: str | None = None, page: int = 1, page_size: int = 100
) -> Page[RedirectDetail]:
    stmt = select(Redirect).order_by(Redirect.from_path)
    if q:
        stmt = stmt.where(or_(Redirect.from_path.ilike(f"%{q}%"), Redirect.to_path.ilike(f"%{q}%")))
    rows, total = await paginate(db, stmt, page, page_size)
    return Page(
        items=[RedirectDetail.model_validate(r) for r in rows],
        total=total,
        page=max(page, 1),
        page_size=min(max(page_size, 1), 100),
    )


@router.get("/{redirect_id}", response_model=RedirectDetail, operation_id="adminGetRedirect")
async def get_redirect(redirect_id: int, _admin: Admin, db: DbSession) -> Redirect:
    return await get_or_404(db, Redirect, redirect_id)


@router.post(
    "",
    response_model=RedirectDetail,
    status_code=201,
    operation_id="adminCreateRedirect",
    dependencies=[WRITE],
)
async def create_redirect(
    body: RedirectIn, admin: Admin, db: DbSession, request: Request
) -> Redirect:
    redirect = Redirect(**body.model_dump())
    db.add(redirect)
    await flush_or_409(db)
    audit.record(
        db,
        user_id=admin.id,
        action="create",
        entity="redirect",
        entity_id=redirect.id,
        changes=audit.diff({}, snapshot(redirect, FIELDS)),
        ip=client_ip(request),
    )
    jobs.revalidate(db, jobs.TAG_REDIRECTS)
    await commit_or_409(db)
    return await get_or_404(db, Redirect, redirect.id)


@router.put(
    "/{redirect_id}",
    response_model=RedirectDetail,
    operation_id="adminUpdateRedirect",
    dependencies=[WRITE],
)
async def update_redirect(
    redirect_id: int, body: RedirectIn, admin: Admin, db: DbSession, request: Request
) -> Redirect:
    redirect = await get_or_404(db, Redirect, redirect_id)
    before = snapshot(redirect, FIELDS)
    for field, value in body.model_dump().items():
        setattr(redirect, field, value)
    audit.record(
        db,
        user_id=admin.id,
        action="update",
        entity="redirect",
        entity_id=redirect_id,
        changes=audit.diff(before, snapshot(redirect, FIELDS)),
        ip=client_ip(request),
    )
    jobs.revalidate(db, jobs.TAG_REDIRECTS)
    await commit_or_409(db)
    db.expire_all()
    return await get_or_404(db, Redirect, redirect_id)


@router.delete(
    "/{redirect_id}", status_code=204, operation_id="adminDeleteRedirect", dependencies=[WRITE]
)
async def delete_redirect(redirect_id: int, admin: Admin, db: DbSession, request: Request) -> None:
    redirect = await get_or_404(db, Redirect, redirect_id)
    await db.delete(redirect)
    audit.record(
        db,
        user_id=admin.id,
        action="delete",
        entity="redirect",
        entity_id=redirect_id,
        changes=audit.diff(snapshot(redirect, FIELDS), {}),
        ip=client_ip(request),
    )
    jobs.revalidate(db, jobs.TAG_REDIRECTS)
    await commit_or_409(db)
