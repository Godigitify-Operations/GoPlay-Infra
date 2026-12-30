from uuid import UUID

from sqlalchemy import and_, func, not_, or_, select, text
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from sqlalchemy.sql.elements import ColumnElement

from app.modules.catalogue.models import Category, Product, ProductStatus


def _has_complete_specs_clause() -> ColumnElement[bool]:
    """True when specifications is non-empty and every row has non-blank label & value."""
    return and_(
        func.jsonb_array_length(Product.specifications) > 0,
        text(
            "NOT EXISTS ("
            "SELECT 1 FROM jsonb_array_elements(products.specifications) AS spec "
            "WHERE btrim(COALESCE(spec->>'label', '')) = '' "
            "OR btrim(COALESCE(spec->>'value', '')) = ''"
            ")"
        ),
    )


class CatalogueRepository:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def list_categories(self) -> list[tuple[Category, int]]:
        stmt = (
            select(Category, func.count(Product.id))
            .outerjoin(Product, Product.category_id == Category.id)
            .group_by(Category.id)
            .order_by(Category.sort_order.asc(), Category.name.asc())
        )
        result = await self._session.execute(stmt)
        return [(row[0], int(row[1])) for row in result.all()]

    async def get_category_by_id(self, category_id: UUID) -> Category | None:
        stmt = select(Category).where(Category.id == category_id)
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

    async def get_category_by_slug(self, slug: str) -> Category | None:
        stmt = select(Category).where(Category.slug == slug)
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

    async def count_all_categories(self) -> int:
        stmt = select(func.count(Category.id))
        result = await self._session.execute(stmt)
        return int(result.scalar_one())

    async def count_products_in_category(self, category_id: UUID) -> int:
        stmt = select(func.count(Product.id)).where(Product.category_id == category_id)
        result = await self._session.execute(stmt)
        return int(result.scalar_one())

    def add_category(self, category: Category) -> Category:
        self._session.add(category)
        return category

    async def get_categories_by_ids(self, category_ids: list[UUID]) -> list[Category]:
        stmt = select(Category).where(Category.id.in_(category_ids))
        result = await self._session.execute(stmt)
        return list(result.scalars().all())

    async def delete_category(self, category: Category) -> None:
        await self._session.delete(category)

    async def list_products(
        self,
        *,
        q: str | None = None,
        category_slug: str | None = None,
        status: ProductStatus | None = None,
        featured: bool | None = None,
        has_datasheet: bool | None = None,
        missing_specs: bool | None = None,
        page: int = 1,
        page_size: int = 100,
    ) -> tuple[list[Product], int]:
        stmt = (
            select(Product)
            .join(Category, Product.category_id == Category.id)
            .options(selectinload(Product.category))
        )
        count_stmt = (
            select(func.count(Product.id))
            .join(Category, Product.category_id == Category.id)
        )

        filters = []
        if category_slug and category_slug != "all":
            filters.append(Category.slug == category_slug)
        if status is not None:
            filters.append(Product.status == status)
        if featured is not None:
            filters.append(Product.is_featured.is_(featured))
        if has_datasheet is not None:
            filters.append(
                Product.datasheet.is_not(None)
                if has_datasheet
                else Product.datasheet.is_(None)
            )
        if missing_specs is not None:
            filters.append(
                not_(_has_complete_specs_clause())
                if missing_specs
                else _has_complete_specs_clause()
            )
        if q:
            pattern = f"%{q.strip()}%"
            filters.append(
                or_(
                    Product.name.ilike(pattern),
                    Product.slug.ilike(pattern),
                    Product.sub_category.ilike(pattern),
                    Product.summary.ilike(pattern),
                    Category.name.ilike(pattern),
                )
            )

        if filters:
            stmt = stmt.where(*filters)
            count_stmt = count_stmt.where(*filters)

        total_result = await self._session.execute(count_stmt)
        total = int(total_result.scalar_one())

        offset = (page - 1) * page_size
        stmt = stmt.order_by(Product.sort_order.asc(), Product.name.asc()).offset(offset).limit(page_size)
        result = await self._session.execute(stmt)
        return list(result.scalars().all()), total

    async def get_products_summary(self) -> tuple[int, int, int, int]:
        total_stmt = select(func.count(Product.id))
        published_stmt = select(func.count(Product.id)).where(
            Product.status == ProductStatus.PUBLISHED
        )
        complete_specs_stmt = select(func.count(Product.id)).where(
            _has_complete_specs_clause()
        )

        total = int((await self._session.execute(total_stmt)).scalar_one())
        published = int((await self._session.execute(published_stmt)).scalar_one())
        complete_specs = int((await self._session.execute(complete_specs_stmt)).scalar_one())
        hidden_or_draft = total - published
        return total, published, hidden_or_draft, complete_specs

    async def get_product_by_id(self, product_id: UUID) -> Product | None:
        stmt = (
            select(Product)
            .options(selectinload(Product.category))
            .where(Product.id == product_id)
        )
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

    async def get_product_by_slug(self, slug: str) -> Product | None:
        stmt = (
            select(Product)
            .options(selectinload(Product.category))
            .where(Product.slug == slug)
        )
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

    async def count_all_products(self) -> int:
        stmt = select(func.count(Product.id))
        result = await self._session.execute(stmt)
        return int(result.scalar_one())

    async def get_max_sort_order(self) -> int:
        stmt = select(func.coalesce(func.max(Product.sort_order), 0))
        result = await self._session.execute(stmt)
        return int(result.scalar_one())

    async def get_products_by_ids(self, product_ids: list[UUID]) -> list[Product]:
        stmt = (
            select(Product)
            .options(selectinload(Product.category))
            .where(Product.id.in_(product_ids))
        )
        result = await self._session.execute(stmt)
        return list(result.scalars().all())

    def add_product(self, product: Product) -> Product:
        self._session.add(product)
        return product

    async def delete_product(self, product: Product) -> None:
        await self._session.delete(product)

    async def replace_related_slug(self, old_slug: str, new_slug: str) -> None:
        stmt = select(Product).where(Product.related_slugs.contains([old_slug]))
        result = await self._session.execute(stmt)
        for item in result.scalars().all():
            item.related_slugs = [
                new_slug if s == old_slug else s for s in (item.related_slugs or [])
            ]

    async def remove_related_slug(self, target_slug: str) -> None:
        stmt = select(Product).where(Product.related_slugs.contains([target_slug]))
        result = await self._session.execute(stmt)
        for item in result.scalars().all():
            item.related_slugs = [
                s for s in (item.related_slugs or []) if s != target_slug
            ]
