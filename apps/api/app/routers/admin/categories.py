"""Admin: product categories (the 26 sports and play categories)."""

from typing import Annotated

from fastapi import APIRouter, HTTPException, Query, Request, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import selectinload

from app.core.deps import Admin, DbSession, require
from app.core.request_meta import client_ip
from app.models import Category, Media, Product
from app.models.enums import ContentStatus, ProductGroup
from app.schemas.catalogue import CategoryIn, CategoryListItem, CategoryOut
from app.schemas.common import Page
from app.services import audit, jobs
from app.services.admin_crud import (
    commit_or_409,
    ensure_exist,
    flush_or_409,
    get_or_404,
    redirect_moved_url,
    save_seo,
    snapshot,
)

router = APIRouter(prefix="/categories", tags=["admin: categories"])
WRITE = require("categories:write")
FIELDS = (
    "name",
    "slug",
    "group",
    "parent_id",
    "summary",
    "hero_image_id",
    "catalogue_id",
    "sort_order",
    "status",
)
DETAIL = (
    selectinload(Category.seo),
    selectinload(Category.hero_image),
    selectinload(Category.catalogue),
)


@router.get("", response_model=Page[CategoryListItem], operation_id="adminListCategories")
async def list_categories(
    _admin: Admin,
    db: DbSession,
    q: str | None = None,
    group: ProductGroup | None = None,
    status_: Annotated[ContentStatus | None, Query(alias="status")] = None,
    page: int = 1,
    page_size: int = 100,
) -> Page[CategoryListItem]:
    count = (
        select(func.count(Product.id)).where(Product.category_id == Category.id).scalar_subquery()
    )
    stmt = select(Category, count.label("product_count")).order_by(
        Category.sort_order, Category.name
    )
    if q:
        stmt = stmt.where(or_(Category.name.ilike(f"%{q}%"), Category.slug.ilike(f"%{q}%")))
    if group:
        stmt = stmt.where(Category.group == group)
    if status_:
        stmt = stmt.where(Category.status == status_)
    total = (await db.execute(select(func.count()).select_from(stmt.subquery()))).scalar_one()
    page, page_size = max(page, 1), min(max(page_size, 1), 100)
    rows = (await db.execute(stmt.limit(page_size).offset((page - 1) * page_size))).all()
    items = [
        CategoryListItem.model_validate(cat).model_copy(update={"product_count": n})
        for cat, n in rows
    ]
    return Page(items=items, total=total, page=page, page_size=page_size)


@router.get("/{category_id}", response_model=CategoryOut, operation_id="adminGetCategory")
async def get_category(category_id: int, _admin: Admin, db: DbSession) -> Category:
    return await get_or_404(db, Category, category_id, *DETAIL)


async def _validate(db: DbSession, body: CategoryIn, self_id: int | None = None) -> None:
    if self_id is not None and body.parent_id == self_id:
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_CONTENT, "A category can't be its own parent"
        )
    await ensure_exist(db, Category, [body.parent_id], "parent_id")
    await ensure_exist(
        db, Media, [body.hero_image_id, body.catalogue_id, body.seo.og_image_id], "hero_image_id"
    )


@router.post(
    "",
    response_model=CategoryOut,
    status_code=201,
    operation_id="adminCreateCategory",
    dependencies=[WRITE],
)
async def create_category(
    body: CategoryIn, admin: Admin, db: DbSession, request: Request
) -> Category:
    await _validate(db, body)
    category = Category(**body.model_dump(include=set(FIELDS)))
    category.seo_id = await save_seo(db, None, body.seo)
    db.add(category)
    await flush_or_409(db)
    audit.record(
        db,
        user_id=admin.id,
        action="create",
        entity="category",
        entity_id=category.id,
        changes=audit.diff({}, snapshot(category, FIELDS)),
        ip=client_ip(request),
    )
    jobs.revalidate(db, jobs.TAG_CATALOGUE, jobs.TAG_REDIRECTS)
    await commit_or_409(db)
    return await get_or_404(db, Category, category.id, *DETAIL)


@router.put(
    "/{category_id}",
    response_model=CategoryOut,
    operation_id="adminUpdateCategory",
    dependencies=[WRITE],
)
async def update_category(
    category_id: int, body: CategoryIn, admin: Admin, db: DbSession, request: Request
) -> Category:
    category = await get_or_404(db, Category, category_id)
    await _validate(db, body, self_id=category_id)
    before = snapshot(category, FIELDS)
    was_published = category.status == ContentStatus.PUBLISHED
    for field, value in body.model_dump(include=set(FIELDS)).items():
        setattr(category, field, value)
    category.seo_id = await save_seo(db, category.seo_id, body.seo)

    if was_published and before["slug"] != category.slug:
        old, new = before["slug"], category.slug
        await redirect_moved_url(db, f"/products/{old}", f"/products/{new}")
        product_slugs = (
            await db.execute(
                select(Product.slug).where(
                    Product.category_id == category_id,
                    Product.status == ContentStatus.PUBLISHED,
                )
            )
        ).scalars()
        for slug in product_slugs:
            await redirect_moved_url(db, f"/products/{old}/{slug}", f"/products/{new}/{slug}")

    audit.record(
        db,
        user_id=admin.id,
        action="update",
        entity="category",
        entity_id=category_id,
        changes=audit.diff(before, snapshot(category, FIELDS)),
        ip=client_ip(request),
    )
    jobs.revalidate(db, jobs.TAG_CATALOGUE, jobs.TAG_REDIRECTS)
    await commit_or_409(db)
    db.expire_all()
    return await get_or_404(db, Category, category_id, *DETAIL)


@router.delete(
    "/{category_id}", status_code=204, operation_id="adminDeleteCategory", dependencies=[WRITE]
)
async def delete_category(category_id: int, admin: Admin, db: DbSession, request: Request) -> None:
    category = await get_or_404(db, Category, category_id)
    in_use = (
        await db.execute(select(func.count(Product.id)).where(Product.category_id == category_id))
    ).scalar_one()
    if in_use:
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            f"This category still has {in_use} product(s). Move or delete them first, "
            "or set the category to Archived.",
        )
    await db.delete(category)
    audit.record(
        db,
        user_id=admin.id,
        action="delete",
        entity="category",
        entity_id=category_id,
        changes=audit.diff(snapshot(category, FIELDS), {}),
        ip=client_ip(request),
    )
    jobs.revalidate(db, jobs.TAG_CATALOGUE, jobs.TAG_REDIRECTS)
    await commit_or_409(db)
