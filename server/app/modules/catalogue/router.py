from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.db import get_db
from app.core.security import require_admin
from app.modules.catalogue.models import ProductStatus
from app.modules.catalogue.schemas import (
    CategoryCreateRequest,
    CategoryReorderRequest,
    CategoryResponse,
    CategoryUpdateRequest,
    ProductCreateRequest,
    ProductListResponse,
    ProductReorderRequest,
    ProductResponse,
    ProductUpdateRequest,
)
from app.modules.catalogue.service import CatalogueService

router = APIRouter(
    prefix="/admin",
    tags=["admin-catalogue"],
    dependencies=[Depends(require_admin)],
)


# ── Categories ────────────────────────────────────────────────────────────────


@router.get("/categories", response_model=list[CategoryResponse])
async def list_categories(
    db: Annotated[AsyncSession, Depends(get_db)],
) -> list[CategoryResponse]:
    service = CatalogueService(db)
    return await service.list_categories()


@router.post(
    "/categories",
    response_model=CategoryResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_category(
    payload: CategoryCreateRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> CategoryResponse:
    service = CatalogueService(db)
    return await service.create_category(payload)


@router.post("/categories/reorder", status_code=status.HTTP_204_NO_CONTENT)
async def reorder_categories(
    payload: CategoryReorderRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> Response:
    service = CatalogueService(db)
    await service.reorder_categories(payload.ordered_ids)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.patch("/categories/{category_id}", response_model=CategoryResponse)
async def update_category(
    category_id: UUID,
    payload: CategoryUpdateRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> CategoryResponse:
    service = CatalogueService(db)
    return await service.update_category(category_id, payload)


@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_category(
    category_id: UUID,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> Response:
    service = CatalogueService(db)
    await service.delete_category(category_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ── Products ──────────────────────────────────────────────────────────────────


@router.get("/products", response_model=ProductListResponse)
async def list_products(
    db: Annotated[AsyncSession, Depends(get_db)],
    q: Annotated[str | None, Query(max_length=160)] = None,
    category_slug: Annotated[str | None, Query(max_length=160)] = None,
    status_filter: Annotated[ProductStatus | None, Query(alias="status")] = None,
    featured: Annotated[bool | None, Query()] = None,
    has_datasheet: Annotated[bool | None, Query()] = None,
    missing_specs: Annotated[bool | None, Query()] = None,
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=200)] = 100,
) -> ProductListResponse:
    service = CatalogueService(db)
    return await service.list_products(
        q=q,
        category_slug=category_slug,
        status_filter=status_filter,
        featured=featured,
        has_datasheet=has_datasheet,
        missing_specs=missing_specs,
        page=page,
        page_size=page_size,
    )


@router.post("/products/reorder", status_code=status.HTTP_204_NO_CONTENT)
async def reorder_products(
    payload: ProductReorderRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> Response:
    service = CatalogueService(db)
    await service.reorder_products(payload.ordered_ids)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/products/{id_or_slug}", response_model=ProductResponse)
async def get_product(
    id_or_slug: str,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ProductResponse:
    service = CatalogueService(db)
    return await service.get_product(id_or_slug)


@router.post(
    "/products",
    response_model=ProductResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_product(
    payload: ProductCreateRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ProductResponse:
    service = CatalogueService(db)
    return await service.create_product(payload)


@router.patch("/products/{product_id}", response_model=ProductResponse)
async def update_product(
    product_id: UUID,
    payload: ProductUpdateRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> ProductResponse:
    service = CatalogueService(db)
    return await service.update_product(product_id, payload)


@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_product(
    product_id: UUID,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> Response:
    service = CatalogueService(db)
    await service.delete_product(product_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
