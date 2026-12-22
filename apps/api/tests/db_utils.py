import asyncio
from collections.abc import Awaitable, Callable

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.pool import NullPool


def run_in_session[T](url: str, fn: Callable[[AsyncSession], Awaitable[T]]) -> T:
    """Run an async function with a fresh session on its own event loop."""

    async def runner() -> T:
        engine = create_async_engine(url, poolclass=NullPool)
        try:
            async with async_sessionmaker(engine, expire_on_commit=False)() as session:
                return await fn(session)
        finally:
            await engine.dispose()

    return asyncio.run(runner())
