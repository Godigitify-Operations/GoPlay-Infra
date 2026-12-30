from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.modules.catalogue.models import CategoryStatus, ProductStatus


def _normalize_slug(value: str) -> str:
    cleaned = value.strip().lower()
    if not cleaned:
        raise ValueError("Slug cannot be empty.")
    allowed = set("abcdefghijklmnopqrstuvwxyz0123456789-")
    if any(ch not in allowed for ch in cleaned) or cleaned.startswith("-") or cleaned.endswith("-"):
        raise ValueError("Slug may only contain lowercase letters, numbers, and hyphens.")
    if "--" in cleaned:
        raise ValueError("Slug cannot contain consecutive hyphens.")
    return cleaned


class ProductSpecSchema(BaseModel):
    id: str = Field(min_length=1, max_length=80)
    label: str = Field(max_length=160)
    value: str = Field(max_length=500)


class ProductFaqSchema(BaseModel):
    id: str = Field(min_length=1, max_length=80)
    question: str = Field(max_length=500)
    answer: str = Field(max_length=2000)


class ProductDatasheetSchema(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    title: str = Field(min_length=1, max_length=200)
    url: str = Field(min_length=1, max_length=1000)


class CategoryCreateRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=1, max_length=160)
    slug: str = Field(min_length=1, max_length=160)
    description: str = Field(default="", max_length=1000)
    image_url: str = Field(default="", max_length=2000)
    status: CategoryStatus = CategoryStatus.PUBLISHED
    parent_id: UUID | None = None
    sort_order: int = Field(default=0, ge=0)

    @field_validator("slug")
    @classmethod
    def validate_slug(cls, value: str) -> str:
        return _normalize_slug(value)


class CategoryUpdateRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str | None = Field(default=None, min_length=1, max_length=160)
    slug: str | None = Field(default=None, min_length=1, max_length=160)
    description: str | None = Field(default=None, max_length=1000)
    image_url: str | None = Field(default=None, max_length=2000)
    status: CategoryStatus | None = None
    parent_id: UUID | None = None
    sort_order: int | None = Field(default=None, ge=0)

    @field_validator("slug")
    @classmethod
    def validate_slug(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return _normalize_slug(value)


class CategoryReorderRequest(BaseModel):
    ordered_ids: list[UUID] = Field(min_length=1)


class CategoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    parent_id: UUID | None
    name: str
    slug: str
    description: str
    image_url: str
    status: CategoryStatus
    sort_order: int
    product_count: int = 0
    created_at: datetime
    updated_at: datetime


class ProductCreateRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=1, max_length=200)
    slug: str = Field(min_length=1, max_length=200)
    category_slug: str = Field(min_length=1, max_length=160)
    sub_category: str = Field(default="", max_length=160)
    summary: str = Field(default="", max_length=2000)
    image_url: str = Field(default="", max_length=2000)
    status: ProductStatus = ProductStatus.DRAFT
    is_featured: bool = False
    sort_order: int | None = Field(default=None, ge=0)
    specs: list[ProductSpecSchema] = Field(default_factory=list)
    datasheet: ProductDatasheetSchema | None = None
    faqs: list[ProductFaqSchema] = Field(default_factory=list)
    related_slugs: list[str] = Field(default_factory=list)

    @field_validator("slug")
    @classmethod
    def validate_slug(cls, value: str) -> str:
        return _normalize_slug(value)


class ProductUpdateRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str | None = Field(default=None, min_length=1, max_length=200)
    slug: str | None = Field(default=None, min_length=1, max_length=200)
    category_slug: str | None = Field(default=None, min_length=1, max_length=160)
    sub_category: str | None = Field(default=None, max_length=160)
    summary: str | None = Field(default=None, max_length=2000)
    image_url: str | None = Field(default=None, max_length=2000)
    status: ProductStatus | None = None
    is_featured: bool | None = None
    sort_order: int | None = Field(default=None, ge=0)
    specs: list[ProductSpecSchema] | None = None
    datasheet: ProductDatasheetSchema | None = None
    faqs: list[ProductFaqSchema] | None = None
    related_slugs: list[str] | None = None

    @field_validator("slug")
    @classmethod
    def validate_slug(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return _normalize_slug(value)


class ProductReorderRequest(BaseModel):
    ordered_ids: list[UUID] = Field(min_length=1)


class ProductResponse(BaseModel):
    id: UUID
    slug: str
    name: str
    category_id: UUID
    category_slug: str
    category_name: str
    sub_category: str
    summary: str
    image_url: str
    status: ProductStatus
    sort_order: int
    is_featured: bool
    specs: list[ProductSpecSchema]
    datasheet: ProductDatasheetSchema | None
    faqs: list[ProductFaqSchema]
    related_slugs: list[str]
    created_at: datetime
    updated_at: datetime


class ProductsSummaryResponse(BaseModel):
    total: int
    published_count: int
    hidden_or_draft_count: int
    complete_specs_count: int


class ProductListResponse(BaseModel):
    items: list[ProductResponse]
    total: int
    page: int
    page_size: int
    summary: ProductsSummaryResponse
