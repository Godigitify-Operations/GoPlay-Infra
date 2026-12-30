from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator
from pydantic.alias_generators import to_camel

from app.modules.enquiries.models import EnquiryStatus


class EnquiryValidatorModel(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        extra="forbid",
    )


class EnquiryStatusRequest(EnquiryValidatorModel):
    status: EnquiryStatus
    follow_up_at: datetime | None = Field(default=None, alias="followUpAt")
    site_visit_at: datetime | None = Field(default=None, alias="siteVisitAt")

    @field_validator("follow_up_at", "site_visit_at")
    @classmethod
    def timezone_must_be_aware(cls, value: datetime | None) -> datetime | None:
        if value is not None and value.tzinfo is None:
            raise ValueError("timestamp must include a timezone")
        return value
