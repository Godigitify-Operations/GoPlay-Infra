"""Test setup. Database tests run against a real Postgres in a separate database
(goplay_test by default), created and migrated once per test run.

Override with TEST_DATABASE_URL. Locally: `docker compose up -d db` first.
"""

import asyncio
import os
from collections.abc import Iterator
from pathlib import Path

import asyncpg  # type: ignore[import-untyped]
import pytest
from alembic import command
from alembic.config import Config
from sqlalchemy.engine import make_url

TEST_DATABASE_URL = os.environ.get(
    "TEST_DATABASE_URL", "postgresql+asyncpg://goplay:goplay@localhost:5432/goplay_test"
)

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

API_DIR = Path(__file__).resolve().parents[1]


def alembic_config() -> Config:
    config = Config(str(API_DIR / "alembic.ini"))
    config.set_main_option("script_location", str(API_DIR / "alembic"))
    config.attributes["url"] = TEST_DATABASE_URL
    config.attributes["configure_logger"] = False
    return config


async def _ensure_database() -> None:
    url = make_url(TEST_DATABASE_URL)
    conn = await asyncpg.connect(
        user=url.username,
        password=url.password,
        host=url.host,
        port=url.port or 5432,
        database="postgres",
    )
    try:
        exists = await conn.fetchval("SELECT 1 FROM pg_database WHERE datname = $1", url.database)
        if not exists:
            await conn.execute(f'CREATE DATABASE "{url.database}"')
    finally:
        await conn.close()


@pytest.fixture(scope="session")
def migrated_db() -> Iterator[str]:
    """A fresh, fully migrated test database (dropped to base first)."""
    asyncio.run(_ensure_database())
    config = alembic_config()
    command.downgrade(config, "base")
    command.upgrade(config, "head")
    yield TEST_DATABASE_URL


async def _truncate_all(url: str) -> None:
    conn = await asyncpg.connect(url.replace("postgresql+asyncpg://", "postgresql://"))
    try:
        tables = await conn.fetch(
            "SELECT tablename FROM pg_tables WHERE schemaname = 'public' "
            "AND tablename <> 'alembic_version'"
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
