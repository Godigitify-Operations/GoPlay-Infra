"""Public content: editable pages, FAQs, redirect lookup and the sitemap list."""

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select, update

from app.core.deps import DbSession
from app.routers.public.helpers import PUBLISHED, seo, seo_load
from app.schemas.public import Faq as FaqOut
from app.schemas.public import PageBlock, PageOut, RedirectOut, SitemapEntry
from prisma.models import Category, Faq, Industry, Page, Product, Project, Redirect, Service

router = APIRouter(tags=["public"])


@router.get("/pages/{slug}", response_model=PageOut, operation_id="publicPage")
async def page(slug: str, db: DbSession) -> PageOut:
    p = (
        await db.execute(
            select(Page)
            .options(seo_load(Page.seo))
            .where(Page.slug == slug, Page.status == PUBLISHED)
        )
    ).scalar_one_or_none()
    if p is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Page not found")
    return PageOut(
        slug=p.slug,
        title=p.title,
        blocks=[PageBlock.model_validate(b) for b in p.blocks],
        seo=seo(p.seo),
        updated_at=p.updated_at,
    )


@router.get("/faqs", response_model=list[FaqOut], operation_id="publicFaqs")
async def faqs(db: DbSession) -> list[FaqOut]:
    """General FAQs (not tied to one service or category), for /faq."""
    rows = await db.execute(
        select(Faq)
        .where(Faq.status == PUBLISHED, Faq.service_id.is_(None), Faq.category_id.is_(None))
        .order_by(Faq.topic, Faq.sort_order, Faq.id)
    )
    return [FaqOut.model_validate(f) for f in rows.scalars()]


@router.get(
    "/redirects", response_model=RedirectOut, operation_id="publicRedirect", responses={404: {}}
)
async def redirect(path: str, db: DbSession) -> RedirectOut:
    """Called by the website when a page is not found."""
    r = (await db.execute(select(Redirect).where(Redirect.from_path == path))).scalar_one_or_none()
    if r is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No redirect")
    await db.execute(update(Redirect).where(Redirect.id == r.id).values(hits=Redirect.hits + 1))
    await db.commit()
    return RedirectOut(to=r.to_path, code=r.code)


@router.get("/sitemap", response_model=list[SitemapEntry], operation_id="publicSitemap")
async def sitemap(db: DbSession) -> list[SitemapEntry]:
    """Every published URL with its last change, for sitemap.xml."""
    entries: list[SitemapEntry] = []
    for model, prefix in (
        (Category, "/products/"),
        (Service, "/services/"),
        (Project, "/projects/"),
        (Industry, "/industries/"),
    ):
        rows = await db.execute(
            select(model.slug, model.updated_at).where(model.status == PUBLISHED)
        )
        entries += [SitemapEntry(path=f"{prefix}{slug}", updated_at=at) for slug, at in rows]
    products = await db.execute(
        select(Category.slug, Product.slug, Product.updated_at)
        .join(Category, Category.id == Product.category_id)
        .where(Product.status == PUBLISHED, Category.status == PUBLISHED)
    )
    entries += [SitemapEntry(path=f"/products/{c}/{p}", updated_at=at) for c, p, at in products]
    pages = await db.execute(select(Page.slug, Page.updated_at).where(Page.status == PUBLISHED))
    entries += [SitemapEntry(path=f"/{slug}", updated_at=at) for slug, at in pages]
    return entries
