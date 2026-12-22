import asyncio

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.pool import NullPool

from app.repositories.numbering import NumberKind, format_number, next_number
from tests.db_utils import run_in_session


def test_format_number() -> None:
    assert format_number("GP-ENQ-", 1) == "GP-ENQ-0001"
    assert format_number("GP-ORD-", 42) == "GP-ORD-0042"
    assert format_number("GP-ENQ-", 12345) == "GP-ENQ-12345"


def test_numbers_increase(migrated_db: str) -> None:
    async def two(session: AsyncSession) -> tuple[str, str]:
        return await next_number(session, NumberKind.ENQUIRY), await next_number(
            session, NumberKind.ENQUIRY
        )

    a, b = run_in_session(migrated_db, two)
    assert a.startswith("GP-ENQ-")
    assert int(b.removeprefix("GP-ENQ-")) == int(a.removeprefix("GP-ENQ-")) + 1


def test_concurrent_requests_never_share_a_number(migrated_db: str) -> None:
    async def many() -> list[str]:
        engine = create_async_engine(migrated_db, poolclass=NullPool)
        maker = async_sessionmaker(engine)

        async def one() -> str:
            async with maker() as session:
                return await next_number(session, NumberKind.ORDER)

        try:
            return await asyncio.gather(*(one() for _ in range(20)))
        finally:
            await engine.dispose()

    numbers = asyncio.run(many())
    assert len(set(numbers)) == 20
