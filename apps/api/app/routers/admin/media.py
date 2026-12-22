"""Admin: media library. Files are uploaded to UploadThing by the Next.js app;
this API keeps the record (see routers/internal.py)."""

from fastapi import APIRouter, Request
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import Admin, DbSession, require
from app.core.media_folders import uploadthing_name
from app.core.request_meta import client_ip
from app.models import Media
from app.models.enums import MediaType
from app.schemas.catalogue import MediaFolderCount, MediaMove, MediaUpdate
from app.schemas.common import MediaOut, Page
from app.services import audit, jobs
from app.services.admin_crud import commit_or_409, get_or_404, paginate, snapshot

router = APIRouter(prefix="/media", tags=["admin: media"])
WRITE = require("media:write")


@router.get("", response_model=Page[MediaOut], operation_id="adminListMedia")
async def list_media(
    _admin: Admin,
    db: DbSession,
    q: str | None = None,
    type: MediaType | None = None,
    folder: str | None = None,
    page: int = 1,
    page_size: int = 48,
) -> Page[MediaOut]:
    stmt = select(Media).order_by(Media.created_at.desc(), Media.id.desc())
    if q:
        stmt = stmt.where(or_(Media.file_name.ilike(f"%{q}%"), Media.alt.ilike(f"%{q}%")))
    if type:
        stmt = stmt.where(Media.type == type)
    if folder:
        # The folder and everything under it.
        folder = folder.strip("/")
        stmt = stmt.where(or_(Media.folder == folder, Media.folder.startswith(f"{folder}/")))
    rows, total = await paginate(db, stmt, page, page_size)
    return Page(
        items=[MediaOut.model_validate(m) for m in rows],
        total=total,
        page=page,
        page_size=min(max(page_size, 1), 100),
    )


@router.get("/folders", response_model=list[MediaFolderCount], operation_id="adminMediaFolders")
async def media_folders(_admin: Admin, db: DbSession) -> list[MediaFolderCount]:
    """Every folder that holds files, with its file count."""
    rows = await db.execute(
        select(Media.folder, func.count()).group_by(Media.folder).order_by(Media.folder)
    )
    return [MediaFolderCount(folder=f, count=c) for f, c in rows.all()]


def _move(db: AsyncSession, items: list[Media], folder: str) -> list[int]:
    """Set the folder and queue the matching rename on UploadThing. Returns moved ids."""
    moved = [m for m in items if m.folder != folder]
    for m in moved:
        m.folder = folder
    if moved:
        jobs.enqueue(
            db,
            jobs.RENAME_FILES,
            {
                "updates": [
                    {
                        "file_key": m.file_key,
                        "new_name": uploadthing_name(folder, m.file_name, m.file_key),
                    }
                    for m in moved
                ]
            },
        )
    return [m.id for m in moved]


@router.post(
    "/move", response_model=list[MediaOut], operation_id="adminMoveMedia", dependencies=[WRITE]
)
async def move_media(body: MediaMove, admin: Admin, db: DbSession, request: Request) -> list[Media]:
    items = list((await db.execute(select(Media).where(Media.id.in_(body.ids)))).scalars())
    before = {m.id: m.folder for m in items}
    for media_id in _move(db, items, body.folder):
        audit.record(
            db,
            user_id=admin.id,
            action="move",
            entity="media",
            entity_id=media_id,
            changes={"folder": [before[media_id], body.folder]},
            ip=client_ip(request),
        )
    await commit_or_409(db)
    return items


@router.patch(
    "/{media_id}", response_model=MediaOut, operation_id="adminUpdateMedia", dependencies=[WRITE]
)
async def update_media(
    media_id: int, body: MediaUpdate, admin: Admin, db: DbSession, request: Request
) -> Media:
    media = await get_or_404(db, Media, media_id)
    fields = ("alt", "folder")
    before = snapshot(media, fields)
    if "alt" in body.model_fields_set:
        media.alt = body.alt.strip() if body.alt and body.alt.strip() else None
    if body.folder is not None:
        _move(db, [media], body.folder)
    audit.record(
        db,
        user_id=admin.id,
        action="update",
        entity="media",
        entity_id=media_id,
        changes=audit.diff(before, snapshot(media, fields)),
        ip=client_ip(request),
    )
    jobs.revalidate(db, jobs.TAG_CATALOGUE)
    await commit_or_409(db)
    return media


@router.delete(
    "/{media_id}", status_code=204, operation_id="adminDeleteMedia", dependencies=[WRITE]
)
async def delete_media(media_id: int, admin: Admin, db: DbSession, request: Request) -> None:
    """Removes the record (galleries drop it, hero images become empty) and queues
    deletion of the file on UploadThing, done by the background worker."""
    media = await get_or_404(db, Media, media_id)
    jobs.enqueue(db, jobs.DELETE_FILES, {"file_keys": [media.file_key]})
    await db.delete(media)
    audit.record(
        db,
        user_id=admin.id,
        action="delete",
        entity="media",
        entity_id=media_id,
        changes={"file_key": [media.file_key, None], "url": [media.url, None]},
        ip=client_ip(request),
    )
    jobs.revalidate(db, jobs.TAG_CATALOGUE)
    await commit_or_409(db)
