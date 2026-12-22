"""Admin: site settings and the site lists (home sports, testimonials, client logos,
certifications, leaders, milestones, industry packages).

The lists share one set of routes built by `_list_router`: list, get, create,
update (PUT, full object) and delete, each audited and refreshing the website."""

from collections.abc import Callable, Sequence
from dataclasses import dataclass, field
from typing import Any

from fastapi import APIRouter, HTTPException, Request, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.core.deps import Admin, DbSession, require
from app.core.request_meta import client_ip
from app.db.base import Base
from app.models import (
    Category,
    Certification,
    ClientLogo,
    HomeSport,
    Industry,
    IndustryPackage,
    Leader,
    Media,
    Milestone,
    Project,
    Testimonial,
)
from app.models.enums import ContentStatus
from app.schemas.site import (
    CertificationIn,
    CertificationOut,
    ClientLogoIn,
    ClientLogoOut,
    HomeSportIn,
    HomeSportOut,
    IndustryPackageIn,
    IndustryPackageOut,
    LeaderIn,
    LeaderOut,
    MilestoneIn,
    MilestoneOut,
    SiteSettingsIn,
    SiteSettingsOut,
    TestimonialIn,
    TestimonialOut,
)
from app.services import audit, jobs, site_settings
from app.services.admin_crud import commit_or_409, ensure_exist, get_or_404, snapshot

router = APIRouter(tags=["admin: site"])
WRITE = require("site:write")
TAGS = (jobs.TAG_SITE, jobs.TAG_CATALOGUE)

SETTINGS_FIELDS = tuple(
    f for f in SiteSettingsIn.model_fields if f not in ("team_photo_ids", "office_photo_ids")
)
SETTINGS_MEDIA = ("logo_id", "logo_dark_id", "home_hero_image_id", "about_hero_image_id")


# --- Settings ----------------------------------------------------------------


async def _settings_out(db: DbSession) -> SiteSettingsOut:
    db.expire_all()
    row = await site_settings.load(db)
    return SiteSettingsOut.model_validate(row).model_copy(
        update={
            "team_photos": await site_settings.gallery(db, "team"),
            "office_photos": await site_settings.gallery(db, "office"),
        }
    )


@router.get("/settings", response_model=SiteSettingsOut, operation_id="adminGetSiteSettings")
async def get_settings(_admin: Admin, db: DbSession) -> SiteSettingsOut:
    out = await _settings_out(db)
    await db.commit()  # keeps the row if load() just created it
    return out


@router.put(
    "/settings",
    response_model=SiteSettingsOut,
    operation_id="adminUpdateSiteSettings",
    dependencies=[WRITE],
)
async def update_settings(
    body: SiteSettingsIn, admin: Admin, db: DbSession, request: Request
) -> SiteSettingsOut:
    await ensure_exist(
        db,
        Media,
        [getattr(body, f) for f in SETTINGS_MEDIA] + body.team_photo_ids + body.office_photo_ids,
        "media",
    )
    row = await site_settings.load(db)
    before = snapshot(row, SETTINGS_FIELDS)
    for name, value in body.model_dump(include=set(SETTINGS_FIELDS)).items():
        setattr(row, name, value)
    await site_settings.set_gallery(db, "team", body.team_photo_ids)
    await site_settings.set_gallery(db, "office", body.office_photo_ids)
    audit.record(
        db,
        user_id=admin.id,
        action="update",
        entity="site_settings",
        entity_id=row.id,
        changes=audit.diff(before, snapshot(row, SETTINGS_FIELDS)),
        ip=client_ip(request),
    )
    jobs.revalidate(db, *TAGS)
    await commit_or_409(db)
    return await _settings_out(db)


# --- Lists -------------------------------------------------------------------


@dataclass(frozen=True)
class SiteList:
    model: type[Base]
    schema_in: type[BaseModel]
    schema_out: type[BaseModel]
    path: str  # URL part, e.g. "testimonials"
    entity: str  # audit log name, e.g. "testimonial"
    name: str  # for operation ids, e.g. "Testimonial"
    plural: str  # e.g. "Testimonials"
    media: Sequence[str] = ()  # relationships to load, e.g. ("photo",)
    links: Sequence[tuple[type[Base], str]] = ()  # (model, field) checked to exist
    order_by: Callable[[Any], Sequence[Any]] = lambda m: (m.sort_order, m.id)
    industry_filter: bool = False
    check: Callable[[Any], None] | None = None
    fields: tuple[str, ...] = field(init=False)

    def __post_init__(self) -> None:
        object.__setattr__(self, "fields", tuple(self.schema_in.model_fields))


def _need_certificate(body: CertificationIn) -> None:
    # CRD: a claim is published only with the certificate itself.
    if body.status == ContentStatus.PUBLISHED and not (body.image_id or body.document_id):
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_CONTENT,
            [
                {
                    "loc": ["body", "document_id"],
                    "msg": "Add the certificate (file or image) before publishing.",
                    "type": "value_error",
                }
            ],
        )


LISTS = (
    SiteList(
        HomeSport,
        HomeSportIn,
        HomeSportOut,
        "home-sports",
        "home_sport",
        "HomeSport",
        "HomeSports",
        media=("image",),
        links=((Category, "category_id"),),
    ),
    SiteList(
        Testimonial,
        TestimonialIn,
        TestimonialOut,
        "testimonials",
        "testimonial",
        "Testimonial",
        "Testimonials",
        media=("photo",),
        links=((Project, "project_id"), (Industry, "industry_id")),
    ),
    SiteList(
        ClientLogo,
        ClientLogoIn,
        ClientLogoOut,
        "client-logos",
        "client_logo",
        "ClientLogo",
        "ClientLogos",
        media=("logo",),
    ),
    SiteList(
        Certification,
        CertificationIn,
        CertificationOut,
        "certifications",
        "certification",
        "Certification",
        "Certifications",
        media=("image", "document"),
        check=_need_certificate,
    ),
    SiteList(
        Leader,
        LeaderIn,
        LeaderOut,
        "leaders",
        "leader",
        "Leader",
        "Leaders",
        media=("photo",),
    ),
    SiteList(
        Milestone,
        MilestoneIn,
        MilestoneOut,
        "milestones",
        "milestone",
        "Milestone",
        "Milestones",
        media=("image",),
        order_by=lambda m: (m.year, m.sort_order, m.id),
    ),
    SiteList(
        IndustryPackage,
        IndustryPackageIn,
        IndustryPackageOut,
        "industry-packages",
        "industry_package",
        "IndustryPackage",
        "IndustryPackages",
        media=("image",),
        links=((Industry, "industry_id"),),
        order_by=lambda m: (m.industry_id, m.sort_order, m.id),
        industry_filter=True,
    ),
)


def _list_router(spec: SiteList) -> APIRouter:
    r = APIRouter(prefix=f"/{spec.path}")
    model: Any = spec.model
    loads = [selectinload(getattr(model, m)) for m in spec.media]
    media_fields = [f"{m}_id" for m in spec.media]
    out_list = list[spec.schema_out]  # type: ignore[name-defined]

    async def _check(db: DbSession, body: Any) -> None:
        if spec.check:
            spec.check(body)
        await ensure_exist(db, Media, [getattr(body, f) for f in media_fields], "media")
        for link_model, name in spec.links:
            await ensure_exist(db, link_model, [getattr(body, name)], name)

    async def _get(db: DbSession, item_id: int) -> Any:
        db.expire_all()
        return await get_or_404(db, model, item_id, *loads)

    def _audit(
        db: DbSession,
        admin: Admin,
        request: Request,
        action: str,
        item_id: int,
        changes: dict[str, Any],
    ) -> None:
        audit.record(
            db,
            user_id=admin.id,
            action=action,
            entity=spec.entity,
            entity_id=item_id,
            changes=changes,
            ip=client_ip(request),
        )

    @r.get("", response_model=out_list, operation_id=f"adminList{spec.plural}")
    async def list_items(_admin: Admin, db: DbSession, industry_id: int | None = None) -> Any:
        stmt = select(model).options(*loads).order_by(*spec.order_by(model))
        if spec.industry_filter and industry_id is not None:
            stmt = stmt.where(model.industry_id == industry_id)
        return list((await db.execute(stmt)).scalars())

    @r.get("/{item_id}", response_model=spec.schema_out, operation_id=f"adminGet{spec.name}")
    async def get_item(item_id: int, _admin: Admin, db: DbSession) -> Any:
        return await _get(db, item_id)

    @r.post(
        "",
        response_model=spec.schema_out,
        status_code=201,
        operation_id=f"adminCreate{spec.name}",
        dependencies=[WRITE],
    )
    async def create_item(
        body: spec.schema_in,  # type: ignore[name-defined]
        admin: Admin,
        db: DbSession,
        request: Request,
    ) -> Any:
        await _check(db, body)
        item = model(**body.model_dump())
        db.add(item)
        await db.flush()
        _audit(db, admin, request, "create", item.id, audit.diff({}, snapshot(item, spec.fields)))
        jobs.revalidate(db, *TAGS)
        await commit_or_409(db)
        return await _get(db, item.id)

    @r.put(
        "/{item_id}",
        response_model=spec.schema_out,
        operation_id=f"adminUpdate{spec.name}",
        dependencies=[WRITE],
    )
    async def update_item(
        item_id: int,
        body: spec.schema_in,  # type: ignore[name-defined]
        admin: Admin,
        db: DbSession,
        request: Request,
    ) -> Any:
        item = await get_or_404(db, model, item_id)
        await _check(db, body)
        before = snapshot(item, spec.fields)
        for name, value in body.model_dump().items():
            setattr(item, name, value)
        _audit(
            db, admin, request, "update", item_id, audit.diff(before, snapshot(item, spec.fields))
        )
        jobs.revalidate(db, *TAGS)
        await commit_or_409(db)
        return await _get(db, item_id)

    @r.delete(
        "/{item_id}",
        status_code=204,
        operation_id=f"adminDelete{spec.name}",
        dependencies=[WRITE],
    )
    async def delete_item(item_id: int, admin: Admin, db: DbSession, request: Request) -> None:
        item = await get_or_404(db, model, item_id)
        before = snapshot(item, spec.fields)
        await db.delete(item)
        _audit(db, admin, request, "delete", item_id, audit.diff(before, {}))
        jobs.revalidate(db, *TAGS)
        await commit_or_409(db)

    return r


for _spec in LISTS:
    router.include_router(_list_router(_spec))
