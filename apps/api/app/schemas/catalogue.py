"""Admin request/response shapes for the catalogue, services, industries and projects.

Updates use PUT with the full object: the admin form always sends every field.
"""

from datetime import datetime
from typing import Annotated

from pydantic import AfterValidator, BaseModel, Field, StringConstraints

from app.core.media_folders import DEFAULT_MEDIA_FOLDER, FolderPath
from app.models.enums import ContentStatus, ProductGroup, ServiceGroup
from app.schemas.common import (
    ApiModel,
    BlankToNone,
    MediaOut,
    Name,
    OptionalText,
    SeoIn,
    SeoOut,
    Slug,
)

ShortText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]
SortOrder = Annotated[int, Field(ge=0, le=100_000)]
Ids = Annotated[list[int], Field(max_length=200)]


def _youtube(value: str | None) -> str | None:
    if value is not None and not value.startswith(
        ("https://www.youtube.com/", "https://youtube.com/", "https://youtu.be/")
    ):
        raise ValueError("Use a YouTube link (https://www.youtube.com/... or https://youtu.be/...)")
    return value


VideoUrl = Annotated[
    Annotated[str, StringConstraints(max_length=500)] | None,
    BlankToNone,
    AfterValidator(_youtube),
]


class _Content(BaseModel):
    status: ContentStatus = ContentStatus.DRAFT
    sort_order: SortOrder = 0
    seo: SeoIn = Field(default_factory=SeoIn)


class _ContentOut(ApiModel):
    id: int
    status: ContentStatus
    sort_order: int
    seo: SeoOut | None
    created_at: datetime
    updated_at: datetime


# --- Categories -------------------------------------------------------------


class CategoryIn(_Content):
    name: Name
    slug: Slug
    group: ProductGroup
    parent_id: int | None = None
    summary: OptionalText = None
    hero_image_id: int | None = None
    catalogue_id: int | None = None


class CategoryListItem(ApiModel):
    id: int
    name: str
    slug: str
    group: ProductGroup
    status: ContentStatus
    sort_order: int
    product_count: int = 0
    updated_at: datetime


class CategoryOut(_ContentOut):
    name: str
    slug: str
    group: ProductGroup
    parent_id: int | None
    summary: str | None
    hero_image: MediaOut | None
    catalogue: MediaOut | None


# --- Products (quote only) ---------------------------------------------------


class SpecRow(BaseModel):
    label: ShortText
    value: Annotated[str, StringConstraints(strip_whitespace=True, max_length=500)]


class ProductIn(_Content):
    name: Name
    slug: Slug
    sku: OptionalText = None
    category_id: int
    description: OptionalText = None
    specs: Annotated[list[SpecRow], Field(max_length=100)] = []
    variants: Annotated[list[ShortText], Field(max_length=100)] = []
    datasheet_id: int | None = None
    enquiry_enabled: bool = True
    gallery_ids: Ids = []
    service_ids: Ids = []


class ProductListItem(ApiModel):
    id: int
    name: str
    slug: str
    sku: str | None
    category_id: int
    category_name: str = ""
    status: ContentStatus
    sort_order: int
    updated_at: datetime


class ProductOut(_ContentOut):
    name: str
    slug: str
    sku: str | None
    category_id: int
    description: str | None
    specs: list[SpecRow]
    variants: list[str]
    datasheet: MediaOut | None
    enquiry_enabled: bool
    gallery: list[MediaOut]
    service_ids: list[int] = []  # filled from the link table


# --- Services ----------------------------------------------------------------


class ProcessStep(BaseModel):
    title: ShortText
    text: Annotated[str, StringConstraints(strip_whitespace=True, max_length=2000)] = ""


class ServiceIn(_Content):
    name: Name
    slug: Slug
    group: ServiceGroup
    summary: OptionalText = None
    intro: OptionalText = None
    hero_image_id: int | None = None
    surface_options: Annotated[list[ShortText], Field(max_length=50)] = []
    process: Annotated[list[ProcessStep], Field(max_length=30)] = []
    brochure_id: int | None = None
    video_id: int | None = None
    video_url: VideoUrl = None
    gallery_ids: Ids = []
    application_ids: Ids = []
    product_ids: Ids = []


class ServiceListItem(ApiModel):
    id: int
    name: str
    slug: str
    group: ServiceGroup
    status: ContentStatus
    sort_order: int
    updated_at: datetime


class ServiceOut(_ContentOut):
    name: str
    slug: str
    group: ServiceGroup
    summary: str | None
    intro: str | None
    hero_image: MediaOut | None
    surface_options: list[str]
    process: list[ProcessStep]
    brochure: MediaOut | None
    video: MediaOut | None
    video_url: str | None
    gallery: list[MediaOut]
    applications: list[MediaOut]
    product_ids: list[int] = []  # filled from the link table


# --- Industries --------------------------------------------------------------


class IndustryIn(_Content):
    name: Name
    slug: Slug
    summary: OptionalText = None
    needs: OptionalText = None
    hero_image_id: int | None = None


class IndustryListItem(ApiModel):
    id: int
    name: str
    slug: str
    status: ContentStatus
    sort_order: int
    updated_at: datetime


class IndustryOut(_ContentOut):
    name: str
    slug: str
    summary: str | None
    needs: str | None
    hero_image: MediaOut | None


# --- Projects ----------------------------------------------------------------


class ProjectIn(_Content):
    title: Name
    slug: Slug
    location: OptionalText = None
    year: Annotated[int | None, Field(ge=1990, le=2100)] = None
    client_name: OptionalText = None
    client_permission: bool = False
    scope: OptionalText = None
    area_sqft: Annotated[int | None, Field(ge=1, le=100_000_000)] = None
    duration: Annotated[Annotated[str, StringConstraints(max_length=100)] | None, BlankToNone] = (
        None
    )
    before_image_id: int | None = None
    video_id: int | None = None
    video_url: VideoUrl = None
    industry_id: int | None = None
    featured: bool = False
    gallery_ids: Ids = []
    service_ids: Ids = []
    product_ids: Ids = []
    category_ids: Ids = []


class ProjectListItem(ApiModel):
    id: int
    title: str
    slug: str
    location: str | None
    year: int | None
    featured: bool
    status: ContentStatus
    sort_order: int
    updated_at: datetime


class ProjectOut(_ContentOut):
    title: str
    slug: str
    location: str | None
    year: int | None
    client_name: str | None
    client_permission: bool
    scope: str | None
    area_sqft: int | None
    duration: str | None
    before_image: MediaOut | None
    video: MediaOut | None
    video_url: str | None
    industry_id: int | None
    featured: bool
    gallery: list[MediaOut]
    service_ids: list[int] = []  # filled from the link table
    product_ids: list[int] = []  # filled from the link table
    category_ids: list[int] = []  # filled from the link table


# --- Media -------------------------------------------------------------------


class MediaUpdate(BaseModel):
    """Only the fields sent are changed."""

    alt: Annotated[str | None, Field(max_length=300)] = None
    folder: FolderPath | None = None


class MediaMove(BaseModel):
    ids: Annotated[list[int], Field(min_length=1, max_length=200)]
    folder: FolderPath


class MediaFolderCount(ApiModel):
    folder: str
    count: int


class MediaCreateInternal(BaseModel):
    """Sent by the Next.js UploadThing callback, not by browsers."""

    file_key: Annotated[str, Field(min_length=1, max_length=255)]
    url: Annotated[str, Field(min_length=1, max_length=1024)]
    name: Annotated[str, Field(max_length=255)] = ""
    mime_type: Annotated[str, Field(min_length=1, max_length=127)]
    size_bytes: Annotated[int, Field(ge=0)]
    folder: FolderPath = DEFAULT_MEDIA_FOLDER
    uploaded_by_id: int | None = None


# --- Dashboard and pickers ---------------------------------------------------


class DashboardOut(BaseModel):
    categories: int
    products: int
    services: int
    projects: int
    industries: int
    media: int
    new_enquiries: int


class GroupOption(BaseModel):
    value: str
    label: str


class AdminOptions(BaseModel):
    categories: list["OptionWithGroup"]
    products: list["OptionWithGroup"]  # group = category name
    services: list["OptionWithGroup"]
    industries: list["OptionWithGroup"]
    projects: list["OptionWithGroup"]
    product_groups: list[GroupOption]
    service_groups: list[GroupOption]


class OptionWithGroup(BaseModel):
    id: int
    name: str
    group: str | None = None
    slug: str | None = None
