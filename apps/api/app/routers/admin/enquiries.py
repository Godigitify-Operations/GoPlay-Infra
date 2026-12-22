"""Admin: the enquiry inbox (quotes and contact messages)."""

from datetime import date, datetime, time, timedelta
from typing import Annotated

from fastapi import APIRouter, HTTPException, Query, Request, status
from sqlalchemy import Select, func, or_, select
from sqlalchemy.orm import aliased

from app.core.deps import Admin, DbSession, require
from app.core.request_meta import client_ip
from app.models import Enquiry, EnquiryNote, Product, Service, User
from app.models.enums import EnquiryStatus, EnquiryType
from app.schemas.common import Option, Page
from app.schemas.content import (
    EnquiryListItem,
    EnquiryNoteOut,
    EnquiryOut,
    EnquiryUpdate,
    StatusCount,
)
from app.services import audit
from app.services.admin_crud import ensure_exist, get_or_404, paginate

router = APIRouter(prefix="/enquiries", tags=["admin: enquiries"])
READ = require("enquiries:read")
WRITE = require("enquiries:write")


def _row_select() -> Select[Enquiry, str, str, str]:
    """Enquiry plus product, service and assignee names (each may be None: outer joins)."""
    assignee = aliased(User)
    return (
        select(Enquiry, Product.name, Service.name, assignee.name)
        .outerjoin(Product, Product.id == Enquiry.product_id)
        .outerjoin(Service, Service.id == Enquiry.service_id)
        .outerjoin(assignee, assignee.id == Enquiry.assigned_to_id)
    )


@router.get(
    "", response_model=Page[EnquiryListItem], operation_id="adminListEnquiries", dependencies=[READ]
)
async def list_enquiries(
    _admin: Admin,
    db: DbSession,
    q: str | None = None,
    status_: Annotated[EnquiryStatus | None, Query(alias="status")] = None,
    type_: Annotated[EnquiryType | None, Query(alias="type")] = None,
    assigned_to: int | None = None,
    date_from: date | None = None,
    date_to: date | None = None,
    page: int = 1,
    page_size: int = 50,
) -> Page[EnquiryListItem]:
    ids = select(Enquiry.id).order_by(Enquiry.id.desc())
    if q:
        like = f"%{q.strip()}%"
        ids = ids.where(
            or_(
                Enquiry.reference.ilike(like),
                Enquiry.name.ilike(like),
                Enquiry.email.ilike(like),
                Enquiry.organisation.ilike(like),
                Enquiry.phone.ilike(like),
            )
        )
    if status_:
        ids = ids.where(Enquiry.status == status_)
    if type_:
        ids = ids.where(Enquiry.type == type_)
    if assigned_to is not None:
        ids = ids.where(Enquiry.assigned_to_id == assigned_to)
    if date_from:
        ids = ids.where(Enquiry.created_at >= datetime.combine(date_from, time.min).astimezone())
    if date_to:
        end = datetime.combine(date_to + timedelta(days=1), time.min).astimezone()
        ids = ids.where(Enquiry.created_at < end)
    page_ids, total = await paginate(db, ids, page, page_size)
    rows = (
        await db.execute(_row_select().where(Enquiry.id.in_(page_ids)).order_by(Enquiry.id.desc()))
    ).all()
    items = [
        EnquiryListItem.model_validate(e).model_copy(
            update={"about": product or service, "assigned_to_name": assignee}
        )
        for e, product, service, assignee in rows
    ]
    return Page(items=items, total=total, page=max(page, 1), page_size=min(max(page_size, 1), 100))


@router.get(
    "/counts",
    response_model=list[StatusCount],
    operation_id="adminEnquiryCounts",
    dependencies=[READ],
)
async def counts(_admin: Admin, db: DbSession) -> list[StatusCount]:
    rows = await db.execute(select(Enquiry.status, func.count()).group_by(Enquiry.status))
    found: dict[EnquiryStatus, int] = dict(rows.all())
    return [StatusCount(status=s, count=found.get(s, 0)) for s in EnquiryStatus]


async def _detail(db: DbSession, enquiry_id: int) -> EnquiryOut:
    row = (await db.execute(_row_select().where(Enquiry.id == enquiry_id))).first()
    if row is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Enquiry not found")
    enquiry, product, service, assignee = row
    notes = await db.execute(
        select(EnquiryNote, User.name)
        .outerjoin(User, User.id == EnquiryNote.user_id)
        .where(EnquiryNote.enquiry_id == enquiry_id)
        .order_by(EnquiryNote.id)
    )
    return EnquiryOut.model_validate(
        {
            **{c.key: getattr(enquiry, c.key) for c in Enquiry.__table__.columns},
            "about": product or service,
            "product_name": product,
            "service_name": service,
            "assigned_to_name": assignee,
            "notes": [
                EnquiryNoteOut.model_validate(n).model_copy(update={"user_name": name})
                for n, name in notes
            ],
        }
    )


@router.get(
    "/{enquiry_id}", response_model=EnquiryOut, operation_id="adminGetEnquiry", dependencies=[READ]
)
async def get_enquiry(enquiry_id: int, _admin: Admin, db: DbSession) -> EnquiryOut:
    return await _detail(db, enquiry_id)


@router.patch(
    "/{enquiry_id}",
    response_model=EnquiryOut,
    operation_id="adminUpdateEnquiry",
    dependencies=[WRITE],
)
async def update_enquiry(
    enquiry_id: int, body: EnquiryUpdate, admin: Admin, db: DbSession, request: Request
) -> EnquiryOut:
    enquiry = await get_or_404(db, Enquiry, enquiry_id)
    sent = body.model_fields_set
    before = {"status": enquiry.status, "assigned_to_id": enquiry.assigned_to_id}

    if "assigned_to_id" in sent and body.assigned_to_id != enquiry.assigned_to_id:
        await ensure_exist(db, User, [body.assigned_to_id], "assigned_to_id")
        enquiry.assigned_to_id = body.assigned_to_id

    new_status = body.status if body.status and body.status != enquiry.status else None
    if new_status or body.note:
        db.add(
            EnquiryNote(
                enquiry_id=enquiry_id,
                user_id=admin.id,
                note=body.note,
                status_from=enquiry.status if new_status else None,
                status_to=new_status,
            )
        )
    if new_status:
        enquiry.status = new_status

    after = {"status": enquiry.status, "assigned_to_id": enquiry.assigned_to_id}
    changes = audit.diff(before, after)
    if changes:
        audit.record(
            db,
            user_id=admin.id,
            action="update",
            entity="enquiry",
            entity_id=enquiry_id,
            changes=changes,
            ip=client_ip(request),
        )
    await db.commit()
    return await _detail(db, enquiry_id)


users_router = APIRouter(prefix="/users", tags=["admin: enquiries"])


@users_router.get("/options", response_model=list[Option], operation_id="adminUserOptions")
async def user_options(_admin: Admin, db: DbSession) -> list[Option]:
    """Active team members, for the "assigned to" dropdown."""
    rows = await db.execute(
        select(User.id, User.name).where(User.is_active.is_(True)).order_by(User.name)
    )
    return [Option(id=i, name=n) for i, n in rows]
