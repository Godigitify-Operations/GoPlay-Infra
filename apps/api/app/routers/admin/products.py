"""Admin: catalogue products inside a category (quote only, never in the cart)."""

from typing import Annotated, Any

from fastapi import APIRouter, Query, Request
from sqlalchemy import or_, select
from sqlalchemy.orm import selectinload

from app.core.deps import Admin, DbSession, require
from app.core.request_meta import client_ip
from app.models import Category, Media, Product, Service
from app.models.catalogue import product_media, service_products
from app.models.enums import ContentStatus
from app.schemas.catalogue import ProductIn, ProductListItem, ProductOut
from app.schemas.common import Page
from app.services import audit, jobs
from app.services.admin_crud import (
    commit_or_409,
    ensure_exist,
    flush_or_409,
    get_or_404,
    linked_ids,
    paginate,
    redirect_moved_url,
    replace_links,
    save_seo,
    snapshot,
)

router = APIRouter(prefix="/products", tags=["admin: products"])
WRITE = require("products:write")
FIELDS = (
    "name",
    "slug",
    "sku",
    "category_id",
    "description",
    "specs",
    "variants",
    "datasheet_id",
    "enquiry_enabled",
    "sort_order",
    "status",
)
DETAIL = (selectinload(Product.seo), selectinload(Product.datasheet), selectinload(Product.gallery))


async def _out(db: DbSession, product_id: int) -> ProductOut:
    db.expire_all()
    product = await get_or_404(db, Product, product_id, *DETAIL)
    service_ids = await linked_ids(db, service_products, "product_id", product_id, "service_id")
    return ProductOut.model_validate(product).model_copy(update={"service_ids": service_ids})


async def _path(db: DbSession, category_id: int, slug: str) -> str:
    cat_slug = (
        await db.execute(select(Category.slug).where(Category.id == category_id))
    ).scalar_one()
    return f"/products/{cat_slug}/{slug}"


@router.get("", response_model=Page[ProductListItem], operation_id="adminListProducts")
async def list_products(
    _admin: Admin,
    db: DbSession,
    q: str | None = None,
    category_id: int | None = None,
    status_: Annotated[ContentStatus | None, Query(alias="status")] = None,
    page: int = 1,
    page_size: int = 50,
) -> Page[ProductListItem]:
    stmt = (
        select(Product)
        .options(selectinload(Product.category))
        .order_by(Product.sort_order, Product.name)
    )
    if q:
        like = f"%{q}%"
        stmt = stmt.where(
            or_(Product.name.ilike(like), Product.sku.ilike(like), Product.slug.ilike(like))
        )
    if category_id:
        stmt = stmt.where(Product.category_id == category_id)
    if status_:
        stmt = stmt.where(Product.status == status_)
    rows, total = await paginate(db, stmt, page, page_size)
    items = [
        ProductListItem.model_validate(p).model_copy(update={"category_name": p.category.name})
        for p in rows
    ]
    return Page(items=items, total=total, page=page, page_size=min(max(page_size, 1), 100))


@router.get("/{product_id}", response_model=ProductOut, operation_id="adminGetProduct")
async def get_product(product_id: int, _admin: Admin, db: DbSession) -> ProductOut:
    return await _out(db, product_id)


async def _validate(db: DbSession, body: ProductIn) -> None:
    await ensure_exist(db, Category, [body.category_id], "category_id")
    await ensure_exist(db, Media, [body.datasheet_id, body.seo.og_image_id], "datasheet_id")
    await ensure_exist(db, Media, body.gallery_ids, "gallery_ids")
    await ensure_exist(db, Service, body.service_ids, "service_ids")


def _values(body: ProductIn) -> dict[str, Any]:
    return body.model_dump(include=set(FIELDS))


async def _save_links(db: DbSession, product_id: int, body: ProductIn) -> None:
    await replace_links(db, product_media, "product_id", product_id, "media_id", body.gallery_ids)
    await replace_links(
        db, service_products, "product_id", product_id, "service_id", body.service_ids
    )


@router.post(
    "",
    response_model=ProductOut,
    status_code=201,
    operation_id="adminCreateProduct",
    dependencies=[WRITE],
)
async def create_product(
    body: ProductIn, admin: Admin, db: DbSession, request: Request
) -> ProductOut:
    await _validate(db, body)
    product = Product(**_values(body))
    product.seo_id = await save_seo(db, None, body.seo)
    db.add(product)
    await flush_or_409(db)
    await _save_links(db, product.id, body)
    audit.record(
        db,
        user_id=admin.id,
        action="create",
        entity="product",
        entity_id=product.id,
        changes=audit.diff({}, snapshot(product, FIELDS)),
        ip=client_ip(request),
    )
    jobs.revalidate(db, jobs.TAG_CATALOGUE, jobs.TAG_REDIRECTS)
    await commit_or_409(db)
    return await _out(db, product.id)


@router.put(
    "/{product_id}",
    response_model=ProductOut,
    operation_id="adminUpdateProduct",
    dependencies=[WRITE],
)
async def update_product(
    product_id: int, body: ProductIn, admin: Admin, db: DbSession, request: Request
) -> ProductOut:
    product = await get_or_404(db, Product, product_id)
    await _validate(db, body)
    before = snapshot(product, FIELDS)
    old_path = await _path(db, product.category_id, product.slug)
    was_published = product.status == ContentStatus.PUBLISHED
    for field, value in _values(body).items():
        setattr(product, field, value)
    product.seo_id = await save_seo(db, product.seo_id, body.seo)
    await _save_links(db, product_id, body)
    if was_published:
        await redirect_moved_url(db, old_path, await _path(db, product.category_id, product.slug))
    audit.record(
        db,
        user_id=admin.id,
        action="update",
        entity="product",
        entity_id=product_id,
        changes=audit.diff(before, snapshot(product, FIELDS)),
        ip=client_ip(request),
    )
    jobs.revalidate(db, jobs.TAG_CATALOGUE, jobs.TAG_REDIRECTS)
    await commit_or_409(db)
    return await _out(db, product_id)


@router.delete(
    "/{product_id}", status_code=204, operation_id="adminDeleteProduct", dependencies=[WRITE]
)
async def delete_product(product_id: int, admin: Admin, db: DbSession, request: Request) -> None:
    product = await get_or_404(db, Product, product_id)
    await db.delete(product)
    audit.record(
        db,
        user_id=admin.id,
        action="delete",
        entity="product",
        entity_id=product_id,
        changes=audit.diff(snapshot(product, FIELDS), {}),
        ip=client_ip(request),
    )
    jobs.revalidate(db, jobs.TAG_CATALOGUE, jobs.TAG_REDIRECTS)
    await commit_or_409(db)
