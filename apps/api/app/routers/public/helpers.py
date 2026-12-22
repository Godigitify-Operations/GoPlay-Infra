"""Turn database rows into public cards. Callers must eager-load what's used."""

from sqlalchemy.orm import selectinload
from sqlalchemy.orm.strategy_options import _AbstractLoad

from app.models import Category, Industry, Media, Product, Project, SeoMeta, Service
from app.models.enums import ContentStatus
from app.schemas.public import (
    CategoryCard,
    IndustryCard,
    ProductCard,
    ProjectCard,
    PublicMedia,
    PublicSeo,
    ServiceCard,
)

PUBLISHED = ContentStatus.PUBLISHED
SUMMARY_LENGTH = 160


def media(m: Media | None) -> PublicMedia | None:
    return PublicMedia.model_validate(m) if m is not None else None


def first(gallery: list[Media]) -> PublicMedia | None:
    return media(gallery[0]) if gallery else None


def seo(s: SeoMeta | None) -> PublicSeo | None:
    if s is None:
        return None
    return PublicSeo(
        title=s.title,
        description=s.description,
        og_image=media(s.og_image),
        canonical=s.canonical,
        noindex=s.noindex,
    )


def short(text: str | None, length: int = SUMMARY_LENGTH) -> str | None:
    """First `length` characters, cut at a word, for cards."""
    if not text:
        return None
    text = " ".join(text.split())
    if len(text) <= length:
        return text
    return text[:length].rsplit(" ", 1)[0].rstrip(",.;:") + "…"


def seo_load(attr: object) -> _AbstractLoad:
    return selectinload(attr).selectinload(SeoMeta.og_image)  # type: ignore[arg-type]


def category_card(c: Category) -> CategoryCard:
    return CategoryCard(
        name=c.name,
        slug=c.slug,
        group=c.group.value,
        group_label=c.group.label,
        summary=c.summary,
        image=media(c.hero_image),
    )


def product_card(p: Product) -> ProductCard:
    return ProductCard(
        name=p.name,
        slug=p.slug,
        category_slug=p.category.slug,
        category_name=p.category.name,
        summary=short(p.description),
        image=first(p.gallery),
    )


def service_card(s: Service) -> ServiceCard:
    return ServiceCard(
        name=s.name,
        slug=s.slug,
        group=s.group.value,
        group_label=s.group.label,
        summary=s.summary,
        image=media(s.hero_image),
    )


def project_card(p: Project) -> ProjectCard:
    return ProjectCard(
        title=p.title,
        slug=p.slug,
        location=p.location,
        year=p.year,
        industry=p.industry.name if p.industry else None,
        image=first(p.gallery),
    )


def industry_card(i: Industry) -> IndustryCard:
    return IndustryCard(name=i.name, slug=i.slug, summary=i.summary, image=media(i.hero_image))


# Eager-load options for each card.
PRODUCT_CARD = (selectinload(Product.category), selectinload(Product.gallery))
PROJECT_CARD = (selectinload(Project.industry), selectinload(Project.gallery))
