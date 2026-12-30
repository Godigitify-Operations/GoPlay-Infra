from uuid import UUID

from fastapi import status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import AppError, ErrorCode
from app.modules.catalogue.models import Category, Product, ProductStatus
from app.modules.catalogue.repository import CatalogueRepository
from app.modules.catalogue.schemas import (
    CategoryCreateRequest,
    CategoryResponse,
    CategoryUpdateRequest,
    ProductCreateRequest,
    ProductDatasheetSchema,
    ProductFaqSchema,
    ProductListResponse,
    ProductResponse,
    ProductSpecSchema,
    ProductsSummaryResponse,
    ProductUpdateRequest,
)


def _to_category_response(category: Category, product_count: int = 0) -> CategoryResponse:
    return CategoryResponse(
        id=category.id,
        parent_id=category.parent_id,
        name=category.name,
        slug=category.slug,
        description=category.description,
        image_url=category.image_url,
        status=category.status,
        sort_order=category.sort_order,
        product_count=product_count,
        created_at=category.created_at,
        updated_at=category.updated_at,
    )


def _to_product_response(product: Product) -> ProductResponse:
    datasheet = (
        ProductDatasheetSchema.model_validate(product.datasheet)
        if product.datasheet is not None
        else None
    )
    return ProductResponse(
        id=product.id,
        slug=product.slug,
        name=product.name,
        category_id=product.category_id,
        category_slug=product.category.slug,
        category_name=product.category.name,
        sub_category=product.sub_category,
        summary=product.summary,
        image_url=product.image_url,
        status=product.status,
        sort_order=product.sort_order,
        is_featured=product.is_featured,
        specs=[ProductSpecSchema.model_validate(item) for item in (product.specifications or [])],
        datasheet=datasheet,
        faqs=[ProductFaqSchema.model_validate(item) for item in (product.faqs or [])],
        related_slugs=list(product.related_slugs or []),
        created_at=product.created_at,
        updated_at=product.updated_at,
    )


class CatalogueService:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session
        self._repo = CatalogueRepository(session)

    # ── Categories ────────────────────────────────────────────────────────────

    async def list_categories(self) -> list[CategoryResponse]:
        rows = await self._repo.list_categories()
        return [_to_category_response(category, count) for category, count in rows]

    async def create_category(self, payload: CategoryCreateRequest) -> CategoryResponse:
        existing = await self._repo.get_category_by_slug(payload.slug)
        if existing is not None:
            raise AppError(
                code=ErrorCode.CONFLICT,
                status_code=status.HTTP_409_CONFLICT,
                message="A category with this slug already exists.",
                fields={"slug": "Slug is already in use."},
            )

        if payload.parent_id is not None:
            parent = await self._repo.get_category_by_id(payload.parent_id)
            if parent is None:
                raise AppError(
                    code=ErrorCode.NOT_FOUND,
                    status_code=status.HTTP_404_NOT_FOUND,
                    message="Parent category not found.",
                    fields={"parent_id": "Parent category does not exist."},
                )

        category = Category(
            parent_id=payload.parent_id,
            name=payload.name.strip(),
            slug=payload.slug,
            description=payload.description.strip(),
            image_url=payload.image_url.strip(),
            status=payload.status,
            sort_order=payload.sort_order,
        )
        self._repo.add_category(category)
        await self._session.commit()
        await self._session.refresh(category)
        return _to_category_response(category, 0)

    async def update_category(
        self, category_id: UUID, payload: CategoryUpdateRequest
    ) -> CategoryResponse:
        category = await self._repo.get_category_by_id(category_id)
        if category is None:
            raise AppError(
                code=ErrorCode.NOT_FOUND,
                status_code=status.HTTP_404_NOT_FOUND,
                message="Category not found.",
            )

        if payload.slug is not None and payload.slug != category.slug:
            conflict = await self._repo.get_category_by_slug(payload.slug)
            if conflict is not None:
                raise AppError(
                    code=ErrorCode.CONFLICT,
                    status_code=status.HTTP_409_CONFLICT,
                    message="A category with this slug already exists.",
                    fields={"slug": "Slug is already in use."},
                )
            category.slug = payload.slug

        if payload.name is not None:
            category.name = payload.name.strip()
        if payload.description is not None:
            category.description = payload.description.strip()
        if payload.image_url is not None:
            category.image_url = payload.image_url.strip()
        if payload.status is not None:
            category.status = payload.status
        if "parent_id" in payload.model_fields_set:
            if payload.parent_id == category.id:
                raise AppError(
                    code=ErrorCode.VALIDATION_ERROR,
                    status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                    message="A category cannot be its own parent.",
                    fields={"parent_id": "Cannot reference self."},
                )
            if payload.parent_id is not None:
                parent = await self._repo.get_category_by_id(payload.parent_id)
                if parent is None:
                    raise AppError(
                        code=ErrorCode.NOT_FOUND,
                        status_code=status.HTTP_404_NOT_FOUND,
                        message="Parent category not found.",
                        fields={"parent_id": "Parent category does not exist."},
                    )
                visited: set[UUID] = {category.id}
                ancestor: Category | None = parent
                while ancestor is not None:
                    if ancestor.id in visited:
                        raise AppError(
                            code=ErrorCode.VALIDATION_ERROR,
                            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                            message="Category hierarchy cannot contain a cycle.",
                            fields={"parent_id": "Cannot set a descendant as parent."},
                        )
                    visited.add(ancestor.id)
                    ancestor = (
                        await self._repo.get_category_by_id(ancestor.parent_id)
                        if ancestor.parent_id is not None
                        else None
                    )
            category.parent_id = payload.parent_id
        if payload.sort_order is not None:
            category.sort_order = payload.sort_order

        await self._session.commit()
        await self._session.refresh(category)
        product_count = await self._repo.count_products_in_category(category.id)
        return _to_category_response(category, product_count)

    async def delete_category(self, category_id: UUID) -> None:
        category = await self._repo.get_category_by_id(category_id)
        if category is None:
            raise AppError(
                code=ErrorCode.NOT_FOUND,
                status_code=status.HTTP_404_NOT_FOUND,
                message="Category not found.",
            )

        count = await self._repo.count_products_in_category(category.id)
        if count > 0:
            raise AppError(
                code=ErrorCode.CONFLICT,
                status_code=status.HTTP_409_CONFLICT,
                message="Cannot delete a category that still has products.",
            )

        await self._repo.delete_category(category)
        await self._session.commit()

    async def reorder_categories(self, ordered_ids: list[UUID]) -> None:
        if len(set(ordered_ids)) != len(ordered_ids):
            raise AppError(
                code=ErrorCode.VALIDATION_ERROR,
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                message="Duplicate category IDs are not allowed when reordering.",
                fields={"ordered_ids": "Remove duplicate IDs."},
            )
        categories = await self._repo.get_categories_by_ids(ordered_ids)
        by_id = {category.id: category for category in categories}
        missing = [str(cid) for cid in ordered_ids if cid not in by_id]
        if missing:
            raise AppError(
                code=ErrorCode.NOT_FOUND,
                status_code=status.HTTP_404_NOT_FOUND,
                message="One or more categories could not be found.",
                fields={"ordered_ids": f"Unknown IDs: {', '.join(missing)}"},
            )
        total_categories = await self._repo.count_all_categories()
        if len(ordered_ids) != total_categories:
            raise AppError(
                code=ErrorCode.VALIDATION_ERROR,
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                message="Reorder must include all categories.",
                fields={"ordered_ids": "Include every category ID."},
            )
        for index, category_id in enumerate(ordered_ids, start=1):
            by_id[category_id].sort_order = index
        await self._session.commit()

    # ── Products ──────────────────────────────────────────────────────────────

    async def list_products(
        self,
        *,
        q: str | None = None,
        category_slug: str | None = None,
        status_filter: ProductStatus | None = None,
        featured: bool | None = None,
        has_datasheet: bool | None = None,
        missing_specs: bool | None = None,
        page: int = 1,
        page_size: int = 100,
    ) -> ProductListResponse:
        items, total = await self._repo.list_products(
            q=q,
            category_slug=category_slug,
            status=status_filter,
            featured=featured,
            has_datasheet=has_datasheet,
            missing_specs=missing_specs,
            page=page,
            page_size=page_size,
        )
        summary_total, published, hidden_or_draft, complete_specs = (
            await self._repo.get_products_summary()
        )
        return ProductListResponse(
            items=[_to_product_response(item) for item in items],
            total=total,
            page=page,
            page_size=page_size,
            summary=ProductsSummaryResponse(
                total=summary_total,
                published_count=published,
                hidden_or_draft_count=hidden_or_draft,
                complete_specs_count=complete_specs,
            ),
        )

    async def get_product(self, id_or_slug: str) -> ProductResponse:
        product: Product | None = None
        try:
            product_uuid = UUID(id_or_slug)
        except ValueError:
            product_uuid = None

        if product_uuid is not None:
            product = await self._repo.get_product_by_id(product_uuid)
        if product is None:
            product = await self._repo.get_product_by_slug(id_or_slug.strip().lower())
        if product is None:
            raise AppError(
                code=ErrorCode.NOT_FOUND,
                status_code=status.HTTP_404_NOT_FOUND,
                message="Product not found.",
            )
        return _to_product_response(product)

    async def create_product(self, payload: ProductCreateRequest) -> ProductResponse:
        existing = await self._repo.get_product_by_slug(payload.slug)
        if existing is not None:
            raise AppError(
                code=ErrorCode.CONFLICT,
                status_code=status.HTTP_409_CONFLICT,
                message="A product with this slug already exists.",
                fields={"slug": "Slug is already in use."},
            )

        category = await self._repo.get_category_by_slug(payload.category_slug)
        if category is None:
            raise AppError(
                code=ErrorCode.NOT_FOUND,
                status_code=status.HTTP_404_NOT_FOUND,
                message="Category not found.",
                fields={"category_slug": "Selected category does not exist."},
            )

        sort_order = (
            payload.sort_order
            if payload.sort_order is not None
            else (await self._repo.get_max_sort_order()) + 1
        )

        product = Product(
            category_id=category.id,
            name=payload.name.strip(),
            slug=payload.slug,
            sub_category=payload.sub_category.strip(),
            summary=payload.summary.strip(),
            image_url=payload.image_url.strip(),
            status=payload.status,
            is_featured=payload.is_featured,
            sort_order=sort_order,
            specifications=[spec.model_dump() for spec in payload.specs],
            datasheet=payload.datasheet.model_dump() if payload.datasheet else None,
            faqs=[faq.model_dump() for faq in payload.faqs],
            related_slugs=list(payload.related_slugs),
        )
        self._repo.add_product(product)
        await self._session.commit()
        created = await self._repo.get_product_by_id(product.id)
        assert created is not None
        return _to_product_response(created)

    async def update_product(
        self, product_id: UUID, payload: ProductUpdateRequest
    ) -> ProductResponse:
        product = await self._repo.get_product_by_id(product_id)
        if product is None:
            raise AppError(
                code=ErrorCode.NOT_FOUND,
                status_code=status.HTTP_404_NOT_FOUND,
                message="Product not found.",
            )

        old_slug: str | None = None
        if payload.slug is not None and payload.slug != product.slug:
            conflict = await self._repo.get_product_by_slug(payload.slug)
            if conflict is not None:
                raise AppError(
                    code=ErrorCode.CONFLICT,
                    status_code=status.HTTP_409_CONFLICT,
                    message="A product with this slug already exists.",
                    fields={"slug": "Slug is already in use."},
                )
            old_slug = product.slug
            product.slug = payload.slug

        if payload.category_slug is not None:
            category = await self._repo.get_category_by_slug(payload.category_slug)
            if category is None:
                raise AppError(
                    code=ErrorCode.NOT_FOUND,
                    status_code=status.HTTP_404_NOT_FOUND,
                    message="Category not found.",
                    fields={"category_slug": "Selected category does not exist."},
                )
            product.category_id = category.id
            product.category = category

        if payload.name is not None:
            product.name = payload.name.strip()
        if payload.sub_category is not None:
            product.sub_category = payload.sub_category.strip()
        if payload.summary is not None:
            product.summary = payload.summary.strip()
        if payload.image_url is not None:
            product.image_url = payload.image_url.strip()
        if payload.status is not None:
            product.status = payload.status
        if payload.is_featured is not None:
            product.is_featured = payload.is_featured
        if payload.sort_order is not None:
            product.sort_order = payload.sort_order
        if payload.specs is not None:
            product.specifications = [spec.model_dump() for spec in payload.specs]
        if "datasheet" in payload.model_fields_set:
            product.datasheet = payload.datasheet.model_dump() if payload.datasheet else None
        if payload.faqs is not None:
            product.faqs = [faq.model_dump() for faq in payload.faqs]
        if payload.related_slugs is not None:
            product.related_slugs = list(payload.related_slugs)

        if old_slug is not None:
            await self._repo.replace_related_slug(old_slug, product.slug)

        await self._session.commit()
        updated = await self._repo.get_product_by_id(product.id)
        assert updated is not None
        return _to_product_response(updated)

    async def delete_product(self, product_id: UUID) -> None:
        product = await self._repo.get_product_by_id(product_id)
        if product is None:
            raise AppError(
                code=ErrorCode.NOT_FOUND,
                status_code=status.HTTP_404_NOT_FOUND,
                message="Product not found.",
            )
        await self._repo.remove_related_slug(product.slug)
        await self._repo.delete_product(product)
        await self._session.commit()

    async def reorder_products(self, ordered_ids: list[UUID]) -> None:
        if len(set(ordered_ids)) != len(ordered_ids):
            raise AppError(
                code=ErrorCode.VALIDATION_ERROR,
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                message="Duplicate product IDs are not allowed when reordering.",
                fields={"ordered_ids": "Remove duplicate IDs."},
            )
        products = await self._repo.get_products_by_ids(ordered_ids)
        by_id = {product.id: product for product in products}
        missing = [str(pid) for pid in ordered_ids if pid not in by_id]
        if missing:
            raise AppError(
                code=ErrorCode.NOT_FOUND,
                status_code=status.HTTP_404_NOT_FOUND,
                message="One or more products could not be found.",
                fields={"ordered_ids": f"Unknown IDs: {', '.join(missing)}"},
            )
        total_products = await self._repo.count_all_products()
        if len(ordered_ids) != total_products:
            raise AppError(
                code=ErrorCode.VALIDATION_ERROR,
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                message="Reorder must include all products.",
                fields={"ordered_ids": "Include every product ID."},
            )
        for index, product_id in enumerate(ordered_ids, start=1):
            by_id[product_id].sort_order = index
        await self._session.commit()
