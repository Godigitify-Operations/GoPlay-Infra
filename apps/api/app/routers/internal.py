"""Server-to-server routes, called only by the Next.js server (never by browsers).
Protected by INTERNAL_API_SECRET in the X-Internal-Secret header."""

import hmac
from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException, status
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert

from app.core.config import get_settings
from app.core.deps import DbSession
from app.models import Media
from app.models.enums import MediaType
from app.schemas.catalogue import MediaCreateInternal
from app.schemas.common import MediaOut
from app.services import audit


async def internal_only(x_internal_secret: Annotated[str | None, Header()] = None) -> None:
    secret = get_settings().internal_api_secret
    if (
        secret is None
        or x_internal_secret is None
        or not hmac.compare_digest(secret.get_secret_value(), x_internal_secret)
    ):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Forbidden")


router = APIRouter(
    prefix="/internal",
    tags=["internal"],
    dependencies=[Depends(internal_only)],
    include_in_schema=False,
)


def media_type_for(mime_type: str, name: str) -> MediaType:
    lowered = name.lower()
    if mime_type.startswith("image/"):
        return MediaType.IMAGE
    if mime_type.startswith("video/"):
        return MediaType.VIDEO
    if mime_type.startswith("model/") or lowered.endswith((".glb", ".gltf")):
        return MediaType.MODEL_3D
    return MediaType.DOCUMENT


@router.post("/media", response_model=MediaOut, status_code=201)
async def create_media(body: MediaCreateInternal, db: DbSession) -> Media:
    """Called by the UploadThing onUploadComplete callback. Safe to repeat:
    UploadThing may retry, and the same file key returns the same record."""
    stmt = (
        insert(Media)
        .values(
            file_key=body.file_key,
            url=body.url,
            file_name=body.name or None,
            type=media_type_for(body.mime_type, body.name),
            mime_type=body.mime_type,
            size_bytes=body.size_bytes,
            folder=body.folder,
            uploaded_by_id=body.uploaded_by_id,
        )
        .on_conflict_do_nothing(index_elements=["file_key"])
        .returning(Media.id)
    )
    new_id = (await db.execute(stmt)).scalar_one_or_none()
    if new_id is not None:
        audit.record(
            db,
            user_id=body.uploaded_by_id,
            action="upload",
            entity="media",
            entity_id=new_id,
            changes={"file_name": [None, body.name], "folder": [None, body.folder]},
        )
    await db.commit()
    media = (await db.execute(select(Media).where(Media.file_key == body.file_key))).scalar_one()
    return media
