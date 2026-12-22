"""Async engine and per-request database session."""

from collections.abc import AsyncIterator
from functools import lru_cache
from typing import Any
from uuid import uuid4

from sqlalchemy.engine import make_url
from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.pool import NullPool

from app.core.config import get_settings

SUPABASE_POOLER_PORT = 6543


class DatabaseNotConfiguredError(RuntimeError):
    pass


def engine_options(url: str, *, environment: str) -> dict[str, Any]:
    options: dict[str, Any] = {"pool_pre_ping": True}
    if make_url(url).port == SUPABASE_POOLER_PORT:
        # Supabase's pooler runs in transaction mode: consecutive statements can
        # reach different Postgres connections, so prepared statements can't be
        # reused. Turn off both caches (asyncpg's and SQLAlchemy's own, which
        # otherwise fails ~40% of requests with "prepared statement ... does not
        # exist") and give each statement a unique name.
        options["connect_args"] = {
            "statement_cache_size": 0,
            "prepared_statement_cache_size": 0,
            "prepared_statement_name_func": lambda: f"__asyncpg_{uuid4()}__",
        }
    if environment == "test":
        # Tests open several event loops; pooled connections can't cross them.
        options["poolclass"] = NullPool
        options.pop("pool_pre_ping")
    return options


@lru_cache
def get_engine() -> AsyncEngine:
    settings = get_settings()
    if settings.database_url is None:
        raise DatabaseNotConfiguredError("DATABASE_URL is not set")
    url = settings.database_url.get_secret_value()
    return create_async_engine(url, **engine_options(url, environment=settings.environment))


@lru_cache
def get_sessionmaker() -> async_sessionmaker[AsyncSession]:
    return async_sessionmaker(get_engine(), expire_on_commit=False)


async def get_db() -> AsyncIterator[AsyncSession]:
    """FastAPI dependency: one session per request, rolled back on error."""
    async with get_sessionmaker()() as session:
        yield session
