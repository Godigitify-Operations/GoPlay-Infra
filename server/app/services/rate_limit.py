"""Fixed-window rate limits stored in Postgres (no Redis).

One statement per check: INSERT ... ON CONFLICT DO UPDATE ... RETURNING count.
Old windows are removed by a cleanup job.
"""

from datetime import UTC, datetime, timedelta

from sqlalchemy import delete
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from prisma.models import RateLimitBucket


def window_start(now: datetime, window: timedelta) -> datetime:
    seconds = int(window.total_seconds())
    epoch = int(now.timestamp())
    return datetime.fromtimestamp(epoch - epoch % seconds, tz=UTC)


async def hit(session: AsyncSession, key: str, *, limit: int, window: timedelta) -> bool:
    """Count one attempt for `key`. Returns False when the limit is exceeded.
    The caller commits, so the attempt counts even if the request then fails."""
    start = window_start(datetime.now(UTC), window)
    stmt = (
        insert(RateLimitBucket)
        .values(key=key[:200], window_start=start, count=1)
        .on_conflict_do_update(
            index_elements=["key", "window_start"],
            set_={"count": RateLimitBucket.count + 1},
        )
        .returning(RateLimitBucket.count)
    )
    count = (await session.execute(stmt)).scalar_one()
    return count <= limit


async def purge_older_than(session: AsyncSession, age: timedelta) -> int:
    result = await session.execute(
        delete(RateLimitBucket).where(RateLimitBucket.window_start < datetime.now(UTC) - age)
    )
    return result.rowcount  # type: ignore[attr-defined,no-any-return]
