"""Shared request/response shapes."""

from datetime import datetime
from typing import Annotated

from pydantic import (
    AfterValidator,
    BaseModel,
    BeforeValidator,
    ConfigDict,
    Field,
    StringConstraints,
)

from app.models.enums import MediaType

Slug = Annotated[
    str,
    # Trim and lower-case first, then check the format (a-z, 0-9, single hyphens).
    BeforeValidator(lambda v: v.strip().lower() if isinstance(v, str) else v),
    StringConstraints(min_length=1, max_length=120, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$"),
]
Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]


def _blank_to_none(value: str | None) -> str | None:
    if value is None:
        return None
    value = value.strip()
    return value or None


OptionalText = Annotated[str | None, AfterValidator(_blank_to_none)]


def _blank_before(value: object) -> object:
    if isinstance(value, str):
        value = value.strip()
        return value or None
    return value


# Use as Annotated[Annotated[str, StringConstraints(...)] | None, BlankToNone]: blank text
# becomes None first, so length and pattern limits only apply to real text.
BlankToNone = BeforeValidator(_blank_before)


class ApiModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class Page[T](BaseModel):
    items: list[T]
    total: int
    page: int
    page_size: int


class MediaOut(ApiModel):
    id: int
    url: str
    type: MediaType
    mime_type: str
    size_bytes: int
    alt: str | None
    width: int | None
    height: int | None
    file_name: str | None
    folder: str
    created_at: datetime


class SeoIn(BaseModel):
    title: Annotated[str | None, Field(max_length=70)] = None
    description: Annotated[str | None, Field(max_length=300)] = None
    og_image_id: int | None = None
    canonical: Annotated[str | None, Field(max_length=1024)] = None
    noindex: bool = False


class SeoOut(ApiModel):
    title: str | None
    description: str | None
    og_image_id: int | None
    canonical: str | None
    noindex: bool


class Option(BaseModel):
    id: int
    name: str
