"""Admin: FAQs (general ones on /faq, or tied to a service or product category)."""

from typing import Annotated

from fastapi import APIRouter, Query, Request
from sqlalchemy import or_, select

from app.core.deps import Admin, DbSession, require
from app.core.request_meta import client_ip
from app.models import Category, Faq, Service
from app.models.enums import ContentStatus
from app.schemas.common import Page
from app.schemas.content import FaqIn, FaqOut
from app.services import audit, jobs
from app.services.admin_crud import commit_or_409, ensure_exist, get_or_404, paginate, snapshot

router = APIRouter(prefix="/faqs", tags=["admin: faqs"])
WRITE = require("faqs:write")
FIELDS = ("question", "answer", "topic", "service_id", "category_id", "sort_order", "status")


async def _check_links(db: DbSession, body: FaqIn) -> None:
    await ensure_exist(db, Service, [body.service_id], "service_id")
    await ensure_exist(db, Category, [body.category_id], "category_id")


@router.get("", response_model=Page[FaqOut], operation_id="adminListFaqs")
async def list_faqs(
    _admin: Admin,
    db: DbSession,
    q: str | None = None,
    topic: str | None = None,
    service_id: int | None = None,
    category_id: int | None = None,
    status_: Annotated[ContentStatus | None, Query(alias="status")] = None,
    page: int = 1,
    page_size: int = 100,
) -> Page[FaqOut]:
    stmt = select(Faq).order_by(Faq.topic, Faq.sort_order, Faq.id)
    if q:
        stmt = stmt.where(or_(Faq.question.ilike(f"%{q}%"), Faq.answer.ilike(f"%{q}%")))
    if topic:
        stmt = stmt.where(Faq.topic == topic)
    if service_id is not None:
        stmt = stmt.where(Faq.service_id == service_id)
    if category_id is not None:
        stmt = stmt.where(Faq.category_id == category_id)
    if status_:
        stmt = stmt.where(Faq.status == status_)
    rows, total = await paginate(db, stmt, page, page_size)
    return Page(
        items=[FaqOut.model_validate(f) for f in rows],
        total=total,
        page=max(page, 1),
        page_size=min(max(page_size, 1), 100),
    )


@router.get("/topics", response_model=list[str], operation_id="adminFaqTopics")
async def topics(_admin: Admin, db: DbSession) -> list[str]:
    return list((await db.execute(select(Faq.topic).distinct().order_by(Faq.topic))).scalars())


@router.get("/{faq_id}", response_model=FaqOut, operation_id="adminGetFaq")
async def get_faq(faq_id: int, _admin: Admin, db: DbSession) -> Faq:
    return await get_or_404(db, Faq, faq_id)


@router.post(
    "", response_model=FaqOut, status_code=201, operation_id="adminCreateFaq", dependencies=[WRITE]
)
async def create_faq(body: FaqIn, admin: Admin, db: DbSession, request: Request) -> Faq:
    await _check_links(db, body)
    faq = Faq(**body.model_dump(include=set(FIELDS)))
    db.add(faq)
    await db.flush()
    audit.record(
        db,
        user_id=admin.id,
        action="create",
        entity="faq",
        entity_id=faq.id,
        changes=audit.diff({}, snapshot(faq, FIELDS)),
        ip=client_ip(request),
    )
    jobs.revalidate(db, jobs.TAG_CONTENT, jobs.TAG_CATALOGUE)
    await commit_or_409(db)
    return await get_or_404(db, Faq, faq.id)


@router.put("/{faq_id}", response_model=FaqOut, operation_id="adminUpdateFaq", dependencies=[WRITE])
async def update_faq(
    faq_id: int, body: FaqIn, admin: Admin, db: DbSession, request: Request
) -> Faq:
    faq = await get_or_404(db, Faq, faq_id)
    await _check_links(db, body)
    before = snapshot(faq, FIELDS)
    for field, value in body.model_dump(include=set(FIELDS)).items():
        setattr(faq, field, value)
    audit.record(
        db,
        user_id=admin.id,
        action="update",
        entity="faq",
        entity_id=faq_id,
        changes=audit.diff(before, snapshot(faq, FIELDS)),
        ip=client_ip(request),
    )
    jobs.revalidate(db, jobs.TAG_CONTENT, jobs.TAG_CATALOGUE)
    await commit_or_409(db)
    db.expire_all()
    return await get_or_404(db, Faq, faq_id)


@router.delete("/{faq_id}", status_code=204, operation_id="adminDeleteFaq", dependencies=[WRITE])
async def delete_faq(faq_id: int, admin: Admin, db: DbSession, request: Request) -> None:
    faq = await get_or_404(db, Faq, faq_id)
    await db.delete(faq)
    audit.record(
        db,
        user_id=admin.id,
        action="delete",
        entity="faq",
        entity_id=faq_id,
        changes=audit.diff(snapshot(faq, FIELDS), {}),
        ip=client_ip(request),
    )
    jobs.revalidate(db, jobs.TAG_CONTENT, jobs.TAG_CATALOGUE)
    await commit_or_409(db)
