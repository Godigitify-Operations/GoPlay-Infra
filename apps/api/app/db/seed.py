"""Load the starting data. Safe to run any number of times: rows are matched by
slug and existing rows are left alone, so admin edits are never overwritten.

Usage: uv run python -m app.db.seed
"""

import asyncio
from dataclasses import dataclass

from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.seed_data import CATEGORIES, PAGES, ROLES, SERVICES, SHOP_CATEGORIES
from app.db.session import get_sessionmaker
from app.models import Category, Page, Role, Service, ShopCategory
from app.models.enums import ContentStatus


@dataclass
class SeedResult:
    roles: int
    categories: int
    services: int
    shop_categories: int
    pages: int = 0


async def _insert_missing(session: AsyncSession, model: type, rows: list[dict[str, object]]) -> int:
    """Insert rows whose slug doesn't exist yet; return how many were added."""
    if not rows:
        return 0
    stmt = pg_insert(model).values(rows).on_conflict_do_nothing(index_elements=["slug"])
    result = await session.execute(stmt.returning(model.id))  # type: ignore[attr-defined]
    return len(result.all())


async def seed(session: AsyncSession) -> SeedResult:
    published = ContentStatus.PUBLISHED
    result = SeedResult(
        roles=await _insert_missing(
            session,
            Role,
            [{"slug": r.slug, "name": r.name, "permissions": r.permissions} for r in ROLES],
        ),
        categories=await _insert_missing(
            session,
            Category,
            [
                {
                    "name": c.name,
                    "slug": c.slug,
                    "group": c.group,
                    "sort_order": i,
                    "status": published,
                }
                for i, c in enumerate(CATEGORIES, start=1)
            ],
        ),
        services=await _insert_missing(
            session,
            Service,
            [
                {
                    "name": s.name,
                    "slug": s.slug,
                    "group": s.group,
                    "sort_order": i,
                    "status": published,
                }
                for i, s in enumerate(SERVICES, start=1)
            ],
        ),
        shop_categories=await _insert_missing(
            session,
            ShopCategory,
            [
                {"name": name, "slug": slug, "sort_order": i, "status": published}
                for i, (name, slug) in enumerate(SHOP_CATEGORIES, start=1)
            ],
        ),
        pages=await _insert_missing(
            session,
            Page,
            [
                {
                    "slug": slug,
                    "title": title,
                    "blocks": [
                        {"heading": None, "body": f"TODO(content): {title} text from the client."}
                    ],
                    "status": published,
                }
                for slug, title in PAGES
            ],
        ),
    )
    await session.commit()
    return result


async def main() -> None:
    async with get_sessionmaker()() as session:
        result = await seed(session)
    print(
        f"Seed done. Added: {result.roles} roles, {result.categories} categories, "
        f"{result.services} services, {result.shop_categories} shop categories, "
        f"{result.pages} pages."
    )


if __name__ == "__main__":
    asyncio.run(main())
