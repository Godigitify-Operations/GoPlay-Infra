"""Test setup. Database tests run against a real Postgres in a separate database
(goplay_test by default), recreated once per test run and built from the Prisma
migrations in packages/db/prisma/migrations (the same SQL `prisma migrate deploy` runs).

Override with TEST_DATABASE_URL. Locally: `docker compose --profile test up -d test-db`
first. Never point it at Supabase: every test run drops and empties the database.
"""

import asyncio
import os
from collections.abc import Iterator
from pathlib import Path

import asyncpg  # type: ignore[import-untyped]
import pytest
from sqlalchemy.engine import make_url

TEST_DATABASE_URL = os.environ.get(
    "TEST_DATABASE_URL", "postgresql+asyncpg://goplay:goplay@localhost:5433/goplay_test"
)
if "supabase" in TEST_DATABASE_URL:
    raise RuntimeError("TEST_DATABASE_URL points at Supabase; tests would wipe it. Use test-db.")

# Must be set before the app reads its settings.
os.environ["ENVIRONMENT"] = "test"
os.environ["DATABASE_URL"] = TEST_DATABASE_URL
os.environ["DIRECT_URL"] = TEST_DATABASE_URL
os.environ["SESSION_SECRET"] = "test-session-secret-" + "x" * 32
os.environ["INTERNAL_API_SECRET"] = "test-internal-secret"
os.environ["SITE_URL"] = "http://localhost:3000"
# Tests never call real services, whatever the developer's .env holds.
for _key in ("BREVO_API_KEY", "CAPTCHA_SECRET", "UPLOADTHING_TOKEN", "CLIENT_IP_HEADER"):
    os.environ[_key] = ""
os.environ["TEAM_EMAIL"] = "team@example.com, sales@example.com"
os.environ["WEB_INTERNAL_URL"] = "http://web.invalid"

REPO_DIR = Path(__file__).resolve().parents[3]
MIGRATIONS_DIR = REPO_DIR / "packages" / "db" / "prisma" / "migrations"


def migration_files() -> list[Path]:
    """Prisma migrations in the order Prisma applies them (folder name order)."""
    return sorted(MIGRATIONS_DIR.glob("*/migration.sql"), key=lambda p: p.parent.name)


def _plain_url(url: str) -> str:
    return url.replace("postgresql+asyncpg://", "postgresql://")


async def _recreate_and_migrate() -> None:
    url = make_url(TEST_DATABASE_URL)
    admin = await asyncpg.connect(
        user=url.username,
        password=url.password,
        host=url.host,
        port=url.port or 5432,
        database="postgres",
    )
    try:
        await admin.execute(f'DROP DATABASE IF EXISTS "{url.database}" WITH (FORCE)')
        await admin.execute(f'CREATE DATABASE "{url.database}"')
    finally:
        await admin.close()
    conn = await asyncpg.connect(_plain_url(TEST_DATABASE_URL))
    try:
        for path in migration_files():
            async with conn.transaction():
                await conn.execute(path.read_text())
    finally:
        await conn.close()


@pytest.fixture(scope="session")
def migrated_db() -> Iterator[str]:
    """A fresh test database with every Prisma migration applied."""
    asyncio.run(_recreate_and_migrate())
    yield TEST_DATABASE_URL


async def _truncate_all(url: str) -> None:
    conn = await asyncpg.connect(_plain_url(url))
    try:
        tables = await conn.fetch(
            "SELECT tablename FROM pg_tables WHERE schemaname = 'public' "
            "AND tablename <> '_prisma_migrations'"
        )
        names = ", ".join(f'"{t["tablename"]}"' for t in tables)
        await conn.execute(f"TRUNCATE {names} RESTART IDENTITY CASCADE")
    finally:
        await conn.close()


@pytest.fixture
def clean_db(migrated_db: str) -> Iterator[str]:
    """Empty every table, then load the seed (roles, categories, services)."""
    from app.db.seed import seed
    from tests.db_utils import run_in_session

    asyncio.run(_truncate_all(migrated_db))
    run_in_session(migrated_db, seed)
    yield migrated_db
