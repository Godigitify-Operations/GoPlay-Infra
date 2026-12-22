"""Public catalogue: menu, home, product categories and products, services,
projects and industries. Published content only; anything else is a 404."""

from typing import Annotated

from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import Table, func, select
from sqlalchemy.orm import selectinload

from app.core.deps import DbSession
from app.models import (
    Category,
    Faq,
    Industry,
    IndustryPackage,
    Product,
    Project,
    Service,
    Testimonial,
)
from app.models.catalogue import project_categories, project_products, project_services
from app.models.enums import ProductGroup, ServiceGroup
from app.routers.public.helpers import (
    PRODUCT_CARD,
    PROJECT_CARD,
    PUBLISHED,
    category_card,
    file,
    gallery,
    industry_card,
    media,
    product_card,
    project_card,
    seo,
    seo_load,
    service_card,
    testimonials,
)
from app.schemas.public import (
    CardGroup,
    CategoryCard,
    CategoryPage,
    HomeOut,
    IndustryCard,
    IndustryPage,
    LinkItem,
    MenuGroup,
    MenuItem,
    MenuOut,
    ProductPage,
    ProjectFilters,
    ProjectList,
    ProjectPage,
    PublicFile,
    PublicPackage,
    PublicProcessStep,
    PublicSpecRow,
    ServiceCard,
    ServicePage,
)
from app.schemas.public import Faq as FaqOut

router = APIRouter(tags=["public"])
PROJECTS_PAGE_SIZE = 12


def _not_found(what: str) -> HTTPException:
    return HTTPException(status.HTTP_404_NOT_FOUND, f"{what} not found")


def _group_order[E: (ProductGroup, ServiceGroup)](enum: type[E]) -> dict[str, int]:
    return {g.value: i for i, g in enumerate(enum)}


async def _published_categories(db: DbSession) -> list[Category]:
    rows = await db.execute(
        select(Category)
        .options(selectinload(Category.hero_image))
        .where(Category.status == PUBLISHED)
        .order_by(Category.sort_order, Category.name)
    )
    order = _group_order(ProductGroup)
    return sorted(rows.scalars(), key=lambda c: order[c.group.value])


async def _published_services(db: DbSession) -> list[Service]:
    rows = await db.execute(
        select(Service)
        .options(selectinload(Service.hero_image))
        .where(Service.status == PUBLISHED)
        .order_by(Service.sort_order, Service.name)
    )
    order = _group_order(ServiceGroup)
    return sorted(rows.scalars(), key=lambda s: order[s.group.value])


@router.get("/menu", response_model=MenuOut, operation_id="publicMenu")
async def menu(db: DbSession) -> MenuOut:
    """The Products & Services mega menu. Counts come from the database."""
    categories = await _published_categories(db)
    services = await _published_services(db)
    product_groups = [
        MenuGroup(
            value=g.value,
            label=g.label,
            items=[MenuItem(name=c.name, slug=c.slug) for c in categories if c.group == g],
        )
        for g in ProductGroup
    ]
    service_groups = [
        MenuGroup(
            value=g.value,
            label=g.label,
            items=[
                MenuItem(name=s.name, slug=s.slug, summary=s.summary)
                for s in services
                if s.group == g
            ],
        )
        for g in ServiceGroup
    ]
    return MenuOut(
        product_groups=[g for g in product_groups if g.items],
        service_groups=[g for g in service_groups if g.items],
        product_count=len(categories),
        service_count=len(services),
    )


@router.get("/home", response_model=HomeOut, operation_id="publicHome")
async def home(db: DbSession) -> HomeOut:
    categories = await _published_categories(db)
    services = await _published_services(db)
    featured = (
        (
            await db.execute(
                select(Project)
                .options(*PROJECT_CARD)
                .where(Project.status == PUBLISHED)
                .order_by(
                    Project.featured.desc(), Project.sort_order, Project.year.desc().nulls_last()
                )
                .limit(6)
            )
        )
        .scalars()
        .all()
    )
    industries = (
        (
            await db.execute(
                select(Industry)
                .options(selectinload(Industry.hero_image))
                .where(Industry.status == PUBLISHED)
                .order_by(Industry.sort_order, Industry.name)
            )
        )
        .scalars()
        .all()
    )
    project_count = (
        await db.execute(
            select(func.count()).select_from(Project).where(Project.status == PUBLISHED)
        )
    ).scalar_one()
    return HomeOut(
        categories=[
            CardGroup[CategoryCard](
                value=g.value,
                label=g.label,
                items=[category_card(c) for c in categories if c.group == g],
            )
            for g in ProductGroup
            if any(c.group == g for c in categories)
        ],
        services=[
            CardGroup[ServiceCard](
                value=g.value,
                label=g.label,
                items=[service_card(s) for s in services if s.group == g],
            )
            for g in ServiceGroup
            if any(s.group == g for s in services)
        ],
        featured_projects=[project_card(p) for p in featured],
        industries=[industry_card(i) for i in industries],
        product_count=len(categories),
        service_count=len(services),
        project_count=project_count,
    )


# --- Products -----------------------------------------------------------------


@router.get(
    "/categories", response_model=list[CardGroup[CategoryCard]], operation_id="publicCategories"
)
async def categories(db: DbSession) -> list[CardGroup[CategoryCard]]:
    """The /products hub: every published category, in its menu group."""
    rows = await _published_categories(db)
    return [
        CardGroup[CategoryCard](
            value=g.value, label=g.label, items=[category_card(c) for c in rows if c.group == g]
        )
        for g in ProductGroup
        if any(c.group == g for c in rows)
    ]


async def _faqs(db: DbSession, **where: int) -> list[FaqOut]:
    stmt = select(Faq).where(Faq.status == PUBLISHED).order_by(Faq.sort_order, Faq.id)
    for column, value in where.items():
        stmt = stmt.where(getattr(Faq, column) == value)
    return [FaqOut.model_validate(f) for f in (await db.execute(stmt)).scalars()]


async def _category(db: DbSession, slug: str) -> Category:
    category = (
        await db.execute(
            select(Category)
            .options(
                selectinload(Category.hero_image),
                selectinload(Category.catalogue),
                seo_load(Category.seo),
            )
            .where(Category.slug == slug, Category.status == PUBLISHED)
        )
    ).scalar_one_or_none()
    if category is None:
        raise _not_found("Category")
    return category


@router.get("/categories/{slug}", response_model=CategoryPage, operation_id="publicCategory")
async def category(slug: str, db: DbSession) -> CategoryPage:
    c = await _category(db, slug)
    products = (
        (
            await db.execute(
                select(Product)
                .options(*PRODUCT_CARD)
                .where(Product.category_id == c.id, Product.status == PUBLISHED)
                .order_by(Product.sort_order, Product.name)
            )
        )
        .scalars()
        .all()
    )
    return CategoryPage(
        **category_card(c).model_dump(),
        catalogue=file(c.catalogue),
        products=[product_card(p) for p in products],
        faqs=await _faqs(db, category_id=c.id),
        seo=seo(c.seo),
    )


async def _projects_linked(
    db: DbSession, link: Table, column: str, owner_id: int, limit: int = 6
) -> list[Project]:
    """Published projects joined through a link table (project_products/_services)."""
    stmt = (
        select(Project)
        .options(*PROJECT_CARD)
        .join(link, link.c.project_id == Project.id)
        .where(link.c[column] == owner_id, Project.status == PUBLISHED)
        .order_by(Project.sort_order, Project.year.desc().nulls_last())
        .limit(limit)
    )
    return list((await db.execute(stmt)).scalars())


@router.get(
    "/categories/{category_slug}/products/{slug}",
    response_model=ProductPage,
    operation_id="publicProduct",
)
async def product(category_slug: str, slug: str, db: DbSession) -> ProductPage:
    c = await _category(db, category_slug)
    p = (
        await db.execute(
            select(Product)
            .options(
                selectinload(Product.gallery),
                selectinload(Product.datasheet),
                seo_load(Product.seo),
                selectinload(Product.services).selectinload(Service.hero_image),
            )
            .where(Product.category_id == c.id, Product.slug == slug, Product.status == PUBLISHED)
        )
    ).scalar_one_or_none()
    if p is None:
        raise _not_found("Product")
    related = (
        (
            await db.execute(
                select(Product)
                .options(*PRODUCT_CARD)
                .where(Product.category_id == c.id, Product.id != p.id, Product.status == PUBLISHED)
                .order_by(Product.sort_order, Product.name)
                .limit(4)
            )
        )
        .scalars()
        .all()
    )
    projects = await _projects_linked(db, project_products, "product_id", p.id)
    return ProductPage(
        name=p.name,
        slug=p.slug,
        category=LinkItem(name=c.name, slug=c.slug),
        description=p.description,
        specs=[PublicSpecRow.model_validate(r) for r in p.specs],
        variants=[str(v) for v in p.variants],
        datasheet=PublicFile.model_validate(p.datasheet) if p.datasheet else None,
        enquiry_enabled=p.enquiry_enabled,
        gallery=[m for m in (media(g) for g in p.gallery) if m],
        services=[service_card(s) for s in p.services if s.status == PUBLISHED],
        projects=[project_card(x) for x in projects],
        related=[product_card(r) for r in related],
        seo=seo(p.seo),
        updated_at=p.updated_at,
    )


# --- Services -----------------------------------------------------------------


@router.get("/services", response_model=list[CardGroup[ServiceCard]], operation_id="publicServices")
async def services(db: DbSession) -> list[CardGroup[ServiceCard]]:
    rows = await _published_services(db)
    return [
        CardGroup[ServiceCard](
            value=g.value, label=g.label, items=[service_card(s) for s in rows if s.group == g]
        )
        for g in ServiceGroup
        if any(s.group == g for s in rows)
    ]


@router.get("/services/{slug}", response_model=ServicePage, operation_id="publicService")
async def service(slug: str, db: DbSession) -> ServicePage:
    s = (
        await db.execute(
            select(Service)
            .options(
                selectinload(Service.hero_image),
                selectinload(Service.gallery),
                selectinload(Service.applications),
                selectinload(Service.brochure),
                selectinload(Service.video),
                seo_load(Service.seo),
                selectinload(Service.products).selectinload(Product.category),
                selectinload(Service.products).selectinload(Product.gallery),
            )
            .where(Service.slug == slug, Service.status == PUBLISHED)
        )
    ).scalar_one_or_none()
    if s is None:
        raise _not_found("Service")
    projects = await _projects_linked(db, project_services, "service_id", s.id)
    return ServicePage(
        **service_card(s).model_dump(),
        intro=s.intro,
        surface_options=[str(o) for o in s.surface_options],
        process=[PublicProcessStep.model_validate(step) for step in s.process],
        gallery=gallery(s.gallery),
        applications=gallery(s.applications),
        brochure=file(s.brochure),
        video=media(s.video),
        video_url=s.video_url,
        products=[
            product_card(p)
            for p in s.products
            if p.status == PUBLISHED and p.category.status == PUBLISHED
        ],
        projects=[project_card(p) for p in projects],
        faqs=await _faqs(db, service_id=s.id),
        seo=seo(s.seo),
        updated_at=s.updated_at,
    )


# --- Projects -----------------------------------------------------------------


@router.get("/projects", response_model=ProjectList, operation_id="publicProjects")
async def projects(
    db: DbSession,
    sport: Annotated[str | None, Query(description="Category slug")] = None,
    industry: Annotated[str | None, Query(description="Industry slug")] = None,
    location: str | None = None,
    page: Annotated[int, Query(ge=1, le=1000)] = 1,
) -> ProjectList:
    stmt = select(Project).where(Project.status == PUBLISHED)
    if sport:
        stmt = (
            stmt.join(project_categories, project_categories.c.project_id == Project.id)
            .join(Category, Category.id == project_categories.c.category_id)
            .where(Category.slug == sport)
        )
    if industry:
        stmt = stmt.join(Industry, Industry.id == Project.industry_id).where(
            Industry.slug == industry
        )
    if location:
        stmt = stmt.where(func.lower(Project.location) == location.strip().lower())
    total = (await db.execute(select(func.count()).select_from(stmt.subquery()))).scalar_one()
    rows = (
        (
            await db.execute(
                stmt.options(*PROJECT_CARD)
                .order_by(
                    Project.featured.desc(),
                    Project.sort_order,
                    Project.year.desc().nulls_last(),
                    Project.id.desc(),
                )
                .limit(PROJECTS_PAGE_SIZE)
                .offset((page - 1) * PROJECTS_PAGE_SIZE)
            )
        )
        .scalars()
        .all()
    )

    # Filter choices: only values that have at least one published project.
    published = select(Project.id).where(Project.status == PUBLISHED).scalar_subquery()
    sports = (
        await db.execute(
            select(Category.name, Category.slug)
            .distinct()
            .join(project_categories, project_categories.c.category_id == Category.id)
            .where(project_categories.c.project_id.in_(published), Category.status == PUBLISHED)
            .order_by(Category.name)
        )
    ).all()
    industries = (
        await db.execute(
            select(Industry.name, Industry.slug)
            .distinct()
            .join(Project, Project.industry_id == Industry.id)
            .where(Project.status == PUBLISHED, Industry.status == PUBLISHED)
            .order_by(Industry.name)
        )
    ).all()
    locations = (
        (
            await db.execute(
                select(Project.location)
                .distinct()
                .where(Project.status == PUBLISHED, Project.location.is_not(None))
                .order_by(Project.location)
            )
        )
        .scalars()
        .all()
    )
    return ProjectList(
        items=[project_card(p) for p in rows],
        total=total,
        page=page,
        page_size=PROJECTS_PAGE_SIZE,
        filters=ProjectFilters(
            sports=[LinkItem(name=n, slug=s) for n, s in sports],
            industries=[LinkItem(name=n, slug=s) for n, s in industries],
            locations=[loc for loc in locations if loc],
        ),
    )


@router.get("/projects/{slug}", response_model=ProjectPage, operation_id="publicProject")
async def project(slug: str, db: DbSession) -> ProjectPage:
    p = (
        await db.execute(
            select(Project)
            .options(
                *PROJECT_CARD,
                seo_load(Project.seo),
                selectinload(Project.services).selectinload(Service.hero_image),
                selectinload(Project.categories),
                selectinload(Project.before_image),
                selectinload(Project.video),
            )
            .where(Project.slug == slug, Project.status == PUBLISHED)
        )
    ).scalar_one_or_none()
    if p is None:
        raise _not_found("Project")
    industry = p.industry if p.industry and p.industry.status == PUBLISHED else None
    return ProjectPage(
        **project_card(p).model_dump(),
        client_name=p.client_name if p.client_permission else None,
        scope=p.scope,
        area_sqft=p.area_sqft,
        duration=p.duration,
        industry_link=LinkItem(name=industry.name, slug=industry.slug) if industry else None,
        before_image=media(p.before_image),
        gallery=gallery(p.gallery),
        video=media(p.video),
        video_url=p.video_url,
        testimonials=await testimonials(db, Testimonial.project_id == p.id, limit=3),
        services=[service_card(s) for s in p.services if s.status == PUBLISHED],
        sports=[LinkItem(name=c.name, slug=c.slug) for c in p.categories if c.status == PUBLISHED],
        seo=seo(p.seo),
        updated_at=p.updated_at,
    )


# --- Industries ---------------------------------------------------------------


@router.get("/industries", response_model=list[IndustryCard], operation_id="publicIndustries")
async def industries(db: DbSession) -> list[IndustryCard]:
    rows = (
        await db.execute(
            select(Industry)
            .options(selectinload(Industry.hero_image))
            .where(Industry.status == PUBLISHED)
            .order_by(Industry.sort_order, Industry.name)
        )
    ).scalars()
    return [industry_card(i) for i in rows]


@router.get("/industries/{slug}", response_model=IndustryPage, operation_id="publicIndustry")
async def industry(slug: str, db: DbSession) -> IndustryPage:
    i = (
        await db.execute(
            select(Industry)
            .options(selectinload(Industry.hero_image), seo_load(Industry.seo))
            .where(Industry.slug == slug, Industry.status == PUBLISHED)
        )
    ).scalar_one_or_none()
    if i is None:
        raise _not_found("Industry")
    rows = (
        await db.execute(
            select(Project)
            .options(*PROJECT_CARD)
            .where(Project.industry_id == i.id, Project.status == PUBLISHED)
            .order_by(Project.featured.desc(), Project.sort_order, Project.year.desc().nulls_last())
            .limit(12)
        )
    ).scalars()
    packages = (
        await db.execute(
            select(IndustryPackage)
            .options(selectinload(IndustryPackage.image))
            .where(IndustryPackage.industry_id == i.id, IndustryPackage.status == PUBLISHED)
            .order_by(IndustryPackage.sort_order, IndustryPackage.id)
        )
    ).scalars()
    return IndustryPage(
        **industry_card(i).model_dump(),
        needs=i.needs,
        packages=[
            PublicPackage(
                name=k.name,
                summary=k.summary,
                items=[str(x) for x in k.items],
                image=media(k.image),
            )
            for k in packages
        ],
        testimonials=await testimonials(db, Testimonial.industry_id == i.id, limit=3),
        projects=[project_card(p) for p in rows],
        seo=seo(i.seo),
        updated_at=i.updated_at,
    )
