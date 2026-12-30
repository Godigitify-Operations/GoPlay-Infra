from datetime import datetime

from sqlalchemy import DateTime, cast, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.enquiries.models import Enquiry, EnquiryStatus

VALID_BUCKETS: frozenset[str] = frozenset({"hour", "day", "month", "year"})
MAX_RECENT_LIMIT = 100


class EnquiryRepository:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def count_by_status(self) -> dict[EnquiryStatus, int]:
        stmt = select(Enquiry.status, func.count(Enquiry.id)).group_by(Enquiry.status)
        rows = (await self._session.execute(stmt)).all()
        return {status: int(count) for status, count in rows}

    async def count_in_window(
        self,
        start_utc: datetime,
        end_utc: datetime,
        status: EnquiryStatus | None = None,
    ) -> int:
        stmt = select(func.count(Enquiry.id)).where(
            Enquiry.created_at >= start_utc,
            Enquiry.created_at < end_utc,
        )
        if status is not None:
            stmt = stmt.where(Enquiry.status == status)
        result = await self._session.execute(stmt)
        return int(result.scalar_one())

    async def list_recent(self, limit: int) -> list[Enquiry]:
        if not 1 <= limit <= MAX_RECENT_LIMIT:
            raise ValueError(f"limit must be between 1 and {MAX_RECENT_LIMIT}, got {limit}")
        stmt = select(Enquiry).order_by(Enquiry.created_at.desc()).limit(limit)
        return list((await self._session.execute(stmt)).scalars().all())

    async def count_by_bucket(
        self,
        bucket: str,
        start_utc: datetime,
        end_utc: datetime,
        tz_name: str,
    ) -> dict[datetime, int]:
        if bucket not in VALID_BUCKETS:
            raise ValueError(
                f"bucket must be one of {sorted(VALID_BUCKETS)}, got {bucket!r}"
            )
        local_ts = func.timezone(tz_name, Enquiry.created_at)
        truncated = func.date_trunc(bucket, local_ts)
        stmt = (
            select(cast(truncated, DateTime(timezone=False)).label("bucket"), func.count(Enquiry.id))
            .where(Enquiry.created_at >= start_utc, Enquiry.created_at < end_utc)
            .group_by(truncated)
            .order_by(truncated)
        )
        rows = (await self._session.execute(stmt)).all()
        return {row[0]: int(row[1]) for row in rows}

    async def list_scheduled_in_window(
        self,
        start_utc: datetime,
        end_utc: datetime,
    ) -> list[Enquiry]:
        stmt = select(Enquiry).where(
            or_(
                (Enquiry.site_visit_at >= start_utc) & (Enquiry.site_visit_at < end_utc),
                (Enquiry.follow_up_at >= start_utc) & (Enquiry.follow_up_at < end_utc),
            )
        )
        return list((await self._session.execute(stmt)).scalars().all())
