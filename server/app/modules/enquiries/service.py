from datetime import datetime

from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.enquiries.models import Enquiry, EnquiryStatus
from app.modules.enquiries.repository import EnquiryRepository

__all__ = ["EnquiryService", "EnquiryStatus"]


class EnquiryService:
    def __init__(self, session: AsyncSession) -> None:
        self._repo = EnquiryRepository(session)

    async def count_by_status(self) -> dict[EnquiryStatus, int]:
        return await self._repo.count_by_status()

    async def count_created_in_window(self, start_utc: datetime, end_utc: datetime) -> int:
        return await self._repo.count_in_window(start_utc, end_utc)

    async def list_recent(self, limit: int) -> list[Enquiry]:
        return await self._repo.list_recent(limit)

    async def count_by_bucket(
        self,
        bucket: str,
        start_utc: datetime,
        end_utc: datetime,
        tz_name: str,
    ) -> dict[datetime, int]:
        return await self._repo.count_by_bucket(bucket, start_utc, end_utc, tz_name)

    async def list_scheduled_in_window(
        self,
        start_utc: datetime,
        end_utc: datetime,
    ) -> list[Enquiry]:
        return await self._repo.list_scheduled_in_window(start_utc, end_utc)
