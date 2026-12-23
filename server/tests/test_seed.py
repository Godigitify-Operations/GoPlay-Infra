from collections import Counter

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.seed import SeedResult, seed
from app.db.seed_data import CATEGORIES, SERVICES
from prisma.models import Category, Role, Service, ShopCategory
from tests.db_utils import run_in_session


async def _counts(session: AsyncSession) -> dict[str, int]:
    async def count(model: type) -> int:
        return (await session.execute(select(func.count()).select_from(model))).scalar_one()

    return {
        "roles": await count(Role),
        "categories": await count(Category),
        "services": await count(Service),
        "shop_categories": await count(ShopCategory),
    }


def test_seed_loads_menu_data_and_is_idempotent(migrated_db: str) -> None:
    first: SeedResult = run_in_session(migrated_db, seed)
    second: SeedResult = run_in_session(migrated_db, seed)
    counts = run_in_session(migrated_db, _counts)

    assert counts == {"roles": 4, "categories": 26, "services": 18, "shop_categories": 3}
    assert second == SeedResult(roles=0, categories=0, services=0, shop_categories=0)
    assert first.categories in (0, 26)  # 0 if an earlier test already seeded


def test_menu_groups_match_the_design() -> None:
    product_groups = Counter(c.group.label for c in CATEGORIES)
    assert product_groups == {
        "Sports products": 16,
        "Play and spaces": 3,
        "Training equipment": 3,
        "Flooring": 2,
        "Merchandise": 2,
    }
    service_groups = Counter(s.group.label for s in SERVICES)
    assert service_groups == {
        "Sports surfaces and flooring": 7,
        "Play equipment": 4,
        "Courts, grounds and training": 4,
        "Fitness": 1,
        "Furniture": 2,
    }


def test_slugs_are_unique() -> None:
    for rows in (CATEGORIES, SERVICES):
        slugs = [r.slug for r in rows]
        assert len(slugs) == len(set(slugs))
