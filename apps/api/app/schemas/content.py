"""Admin request/response shapes for enquiries, FAQs, pages and redirects."""

from datetime import datetime
from ipaddress import IPv4Address, IPv6Address
from typing import Annotated, Any

from pydantic import AfterValidator, BaseModel, Field, StringConstraints, model_validator

from app.models.enums import ContentStatus, EnquiryStatus, EnquiryType
from app.schemas.common import ApiModel, Name, OptionalText, SeoIn, SeoOut, Slug

SortOrder = Annotated[int, Field(ge=0, le=100_000)]
LongText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=20_000)]

# --- Enquiries ----------------------------------------------------------------


class EnquiryListItem(ApiModel):
    id: int
    reference: str
    type: EnquiryType
    name: str
    organisation: str | None
    email: str
    phone: str | None
    location: str | None
    about: str | None = None
    status: EnquiryStatus
    assigned_to_id: int | None
    assigned_to_name: str | None = None
    created_at: datetime


class EnquiryNoteOut(ApiModel):
    id: int
    user_id: int | None
    user_name: str | None = None
    note: str | None
    status_from: EnquiryStatus | None
    status_to: EnquiryStatus | None
    created_at: datetime


class EnquiryOut(EnquiryListItem):
    product_id: int | None
    service_id: int | None
    product_name: str | None = None
    service_name: str | None = None
    quantity_or_scale: str | None
    budget: str | None
    message: str | None
    consent: bool
    source_page: str | None
    utm: dict[str, Any]
    ip: IPv4Address | IPv6Address | None
    user_agent: str | None
    updated_at: datetime
    notes: list[EnquiryNoteOut] = []


class EnquiryUpdate(BaseModel):
    """Only the fields that are sent change. `assigned_to_id: null` unassigns."""

    status: EnquiryStatus | None = None
    assigned_to_id: int | None = None
    note: Annotated[OptionalText, Field(max_length=5000)] = None


class StatusCount(BaseModel):
    status: EnquiryStatus
    count: int


# --- FAQs -----------------------------------------------------------------------


class FaqIn(BaseModel):
    question: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=500)]
    answer: LongText
    topic: Name
    service_id: int | None = None
    category_id: int | None = None
    sort_order: SortOrder = 0
    status: ContentStatus = ContentStatus.DRAFT


class FaqOut(ApiModel):
    id: int
    question: str
    answer: str
    topic: str
    service_id: int | None
    category_id: int | None
    sort_order: int
    status: ContentStatus
    created_at: datetime
    updated_at: datetime


# --- Pages ----------------------------------------------------------------------


class PageBlockIn(BaseModel):
    heading: OptionalText = None
    body: LongText


class PageIn(BaseModel):
    slug: Slug
    title: Name
    blocks: Annotated[list[PageBlockIn], Field(max_length=100)] = []
    status: ContentStatus = ContentStatus.DRAFT
    seo: SeoIn = Field(default_factory=SeoIn)


class PageListItem(ApiModel):
    id: int
    slug: str
    title: str
    status: ContentStatus
    updated_at: datetime


class PageDetail(PageListItem):
    blocks: list[PageBlockIn]
    seo: SeoOut | None
    published_at: datetime | None
    created_at: datetime


# --- Redirects ------------------------------------------------------------------


def _site_path(value: str) -> str:
    value = value.strip()
    if not value.startswith("/") or value.startswith("//") or any(c.isspace() for c in value):
        raise ValueError("Must be a path on this site, starting with / (e.g. /old-page).")
    return value.rstrip("/") or "/"


def _target(value: str) -> str:
    value = value.strip()
    if value.startswith("https://"):
        return value
    return _site_path(value)


SitePath = Annotated[str, StringConstraints(max_length=1024), AfterValidator(_site_path)]
Target = Annotated[str, StringConstraints(max_length=1024), AfterValidator(_target)]


class RedirectIn(BaseModel):
    from_path: SitePath
    to_path: Target
    code: Annotated[int, Field(ge=301, le=302)] = 301

    @model_validator(mode="after")
    def _not_to_itself(self) -> "RedirectIn":
        if self.from_path == self.to_path:
            raise ValueError("A redirect can't point to itself.")
        return self


class RedirectDetail(ApiModel):
    id: int
    from_path: str
    to_path: str
    code: int
    hits: int
    created_at: datetime
    updated_at: datetime
