"""The single site settings row and its ordered photo lists."""

from sqlalchemy import delete, insert, select
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models import Media, SiteSettings
from app.models.site import site_gallery

SETTINGS_ID = 1
GALLERY_SECTIONS = ("team", "office")

_MEDIA = (
    selectinload(SiteSettings.logo),
    selectinload(SiteSettings.logo_dark),
    selectinload(SiteSettings.home_hero_image),
    selectinload(SiteSettings.about_hero_image),
)


async def load(db: AsyncSession) -> SiteSettings:
    """The settings row with its images. Created empty if missing (the migration adds it)."""
    await db.execute(
        pg_insert(SiteSettings).values(id=SETTINGS_ID).on_conflict_do_nothing(index_elements=["id"])
    )
    stmt = select(SiteSettings).where(SiteSettings.id == SETTINGS_ID).options(*_MEDIA)
    return (await db.execute(stmt.execution_options(populate_existing=True))).scalar_one()


async def gallery(db: AsyncSession, section: str) -> list[Media]:
    stmt = (
        select(Media)
        .join(site_gallery, site_gallery.c.media_id == Media.id)
        .where(site_gallery.c.section == section)
        .order_by(site_gallery.c.sort_order)
    )
    return list((await db.execute(stmt)).scalars())


async def set_gallery(db: AsyncSession, section: str, media_ids: list[int]) -> None:
    await db.execute(delete(site_gallery).where(site_gallery.c.section == section))
    ids = list(dict.fromkeys(media_ids))
    if ids:
        await db.execute(
            insert(site_gallery),
            [{"section": section, "media_id": m, "sort_order": i} for i, m in enumerate(ids)],
        )
