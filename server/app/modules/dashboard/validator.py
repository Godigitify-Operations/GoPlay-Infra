from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel


class DashboardValidatorModel(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        extra="forbid",
    )


class DashboardTrendQuery(DashboardValidatorModel):
    range: Literal["day", "week", "month", "year"] = "month"
    anchor_date: date | None = Field(default=None, alias="anchorDate")


class DashboardSnapshotQuery(DashboardTrendQuery):
    month: str | None = Field(default=None, pattern=r"^\d{4}-(0[1-9]|1[0-2])$")
    recent_limit: int = Field(default=12, ge=1, le=50, alias="recentLimit")


class DashboardCalendarQuery(DashboardValidatorModel):
    month: str | None = Field(default=None, pattern=r"^\d{4}-(0[1-9]|1[0-2])$")
    anchor_date: date | None = Field(default=None, alias="anchorDate")
