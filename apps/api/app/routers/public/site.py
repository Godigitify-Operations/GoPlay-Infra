"""Public company content: site details (every page), home sections and the About page."""

from datetime import UTC, datetime
from typing import Any

from fastapi import APIRouter
from sqlalchemy import func, select
from sqlalchemy.orm import selectinload

from app.core.deps import DbSession
from app.models import (
    Category,
    Certification,
    ClientLogo,
    HomeSport,
    Leader,
    Milestone,
    Testimonial,
)
from app.models.enums import ProductGroup
from app.routers.public.helpers import PUBLISHED, file, gallery, media, testimonials
from app.schemas.site import (
    AboutOut,
    HomeSections,
    PublicCertification,
    PublicClientLogo,
    PublicHomeSport,
    PublicLeader,
    PublicMilestone,
    PublicSite,
    PublicSocial,
)
from app.services import site_settings

router = APIRouter(tags=["public: site"])

SOCIAL = ("facebook", "instagram", "linkedin", "youtube", "x")


async def _published(db: DbSession, model: Any, *loads: Any, order: Any = None) -> list[Any]:
    stmt = (
        select(model)
        .options(*(selectinload(getattr(model, name)) for name in loads))
        .where(model.status == PUBLISHED)
        .order_by(*(order if order is not None else (model.sort_order, model.id)))
    )
    return list((await db.execute(stmt)).scalars())


async def _certifications(db: DbSession) -> list[PublicCertification]:
    rows = await _published(db, Certification, "image", "document")
    return [
        PublicCertification(
            name=c.name,
            issuer=c.issuer,
            summary=c.summary,
            image=media(c.image),
            document=file(c.document),
        )
        for c in rows
    ]


@router.get("/site", response_model=PublicSite, operation_id="publicSite")
async def site(db: DbSession) -> PublicSite:
    s = await site_settings.load(db)
    await db.commit()
    sports = (
        await db.execute(
            select(func.count()).where(
                Category.status == PUBLISHED, Category.group == ProductGroup.SPORTS_PRODUCTS
            )
        )
    ).scalar_one()
    year = datetime.now(UTC).year
    return PublicSite(
        logo=media(s.logo),
        logo_dark=media(s.logo_dark),
        phone=s.phone,
        whatsapp=s.whatsapp,
        email=s.email,
        address=s.address,
        hours=s.hours,
        map_url=s.map_url,
        gstin=s.gstin,
        social=[
            PublicSocial(platform=name, url=url)
            for name in SOCIAL
            if (url := getattr(s, f"{name}_url"))
        ],
        year_established=s.year_established,
        years_experience=year - s.year_established if s.year_established else None,
        projects_completed=s.projects_completed,
        states_covered=s.states_covered,
        sports_categories=sports,
        google_rating=s.google_rating,
        google_review_count=s.google_review_count,
        google_reviews_url=s.google_reviews_url,
        free_site_visit_cities=s.free_site_visit_cities,
        response_time=s.response_time,
        warranty=s.warranty,
    )


@router.get("/home/sections", response_model=HomeSections, operation_id="publicHomeSections")
async def home_sections(db: DbSession) -> HomeSections:
    s = await site_settings.load(db)
    await db.commit()
    sports = await _published(db, HomeSport, "image", "category")
    clients = await _published(db, ClientLogo, "logo")
    return HomeSections(
        hero_image=media(s.home_hero_image),
        sports=[
            PublicHomeSport(
                name=h.name,
                category_slug=(
                    h.category.slug if h.category and h.category.status == PUBLISHED else None
                ),
                image=media(h.image),
            )
            for h in sports
        ],
        testimonials=await testimonials(db, Testimonial.show_on_home.is_(True), limit=6),
        clients=[
            PublicClientLogo(name=c.name, logo=media(c.logo), website_url=c.website_url)
            for c in clients
        ],
        certifications=await _certifications(db),
    )


@router.get("/about", response_model=AboutOut, operation_id="publicAbout")
async def about(db: DbSession) -> AboutOut:
    s = await site_settings.load(db)
    await db.commit()
    leaders = await _published(db, Leader, "photo")
    milestones = await _published(
        db, Milestone, "image", order=(Milestone.year, Milestone.sort_order, Milestone.id)
    )
    return AboutOut(
        hero_image=media(s.about_hero_image),
        intro=s.about_intro,
        vision=s.vision,
        mission=s.mission,
        leaders=[
            PublicLeader(
                name=p.name,
                role=p.role,
                bio=p.bio,
                photo=media(p.photo),
                linkedin_url=p.linkedin_url,
            )
            for p in leaders
        ],
        milestones=[
            PublicMilestone(year=m.year, title=m.title, text=m.text, image=media(m.image))
            for m in milestones
        ],
        certifications=await _certifications(db),
        team_photos=gallery(await site_settings.gallery(db, "team")),
        office_photos=gallery(await site_settings.gallery(db, "office")),
    )
