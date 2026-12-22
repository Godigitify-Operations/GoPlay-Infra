"""Quote-only catalogue: product categories, products, services, industries, projects.

Nothing here can be bought online; shop items live in shop.py.
"""

from typing import Any

from sqlalchemy import (
    Column,
    ForeignKey,
    Integer,
    SmallInteger,
    String,
    Table,
    Text,
    UniqueConstraint,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, BigInt, IntPk, TimestampMixin, str_enum
from app.models.enums import ContentStatus, ProductGroup, ServiceGroup
from app.models.media import Media, SeoMeta


def _link(name: str, left: str, right: str, *, ordered: bool = False) -> Table:
    """Many-to-many link table; both sides cascade on delete."""
    columns: list[Column[Any]] = [
        Column(
            f"{left}_id", ForeignKey(f"{_plural(left)}.id", ondelete="CASCADE"), primary_key=True
        ),
        Column(
            f"{right}_id", ForeignKey(f"{_plural(right)}.id", ondelete="CASCADE"), primary_key=True
        ),
    ]
    if ordered:
        columns.append(Column("sort_order", Integer, nullable=False, server_default=text("0")))
    return Table(name, Base.metadata, *columns)


def _plural(entity: str) -> str:
    return {"category": "categories", "media": "media", "industry": "industries"}.get(
        entity, f"{entity}s"
    )


def _status() -> Mapped[ContentStatus]:
    return mapped_column(
        str_enum(ContentStatus, "status"), server_default=ContentStatus.DRAFT.value, index=True
    )


def _seo() -> Mapped[int | None]:
    return mapped_column(ForeignKey("seo_meta.id", ondelete="SET NULL"))


def _image() -> Mapped[int | None]:
    return mapped_column(ForeignKey("media.id", ondelete="SET NULL"))


service_products = _link("service_products", "service", "product")
project_services = _link("project_services", "project", "service")
project_products = _link("project_products", "project", "product")
project_categories = _link("project_categories", "project", "category")
product_media = _link("product_media", "product", "media", ordered=True)
service_media = _link("service_media", "service", "media", ordered=True)
project_media = _link("project_media", "project", "media", ordered=True)
# Service page "applications" photos (CRD: 6 to 8), separate from the main gallery.
service_applications = _link("service_applications", "service", "media", ordered=True)


class Category(TimestampMixin, Base):
    """A product category, e.g. Cricket. The 26 are grouped for the mega menu."""

    __tablename__ = "categories"

    id: Mapped[IntPk]
    name: Mapped[str] = mapped_column(String(120))
    slug: Mapped[str] = mapped_column(String(120), unique=True)
    group: Mapped[ProductGroup] = mapped_column(str_enum(ProductGroup, "group"))
    parent_id: Mapped[BigInt | None] = mapped_column(
        ForeignKey("categories.id", ondelete="SET NULL"), index=True
    )
    summary: Mapped[str | None] = mapped_column(Text)
    hero_image_id: Mapped[int | None] = _image()
    catalogue_id: Mapped[int | None] = _image()  # catalogue PDF
    sort_order: Mapped[int] = mapped_column(Integer, server_default=text("0"))
    seo_id: Mapped[int | None] = _seo()
    status: Mapped[ContentStatus] = _status()

    products: Mapped[list["Product"]] = relationship(back_populates="category", lazy="raise")
    children: Mapped[list["Category"]] = relationship(lazy="raise")
    seo: Mapped[SeoMeta | None] = relationship(lazy="raise")
    hero_image: Mapped[Media | None] = relationship(foreign_keys=[hero_image_id], lazy="raise")
    catalogue: Mapped[Media | None] = relationship(foreign_keys=[catalogue_id], lazy="raise")


class Product(TimestampMixin, Base):
    """A catalogue item inside a category. Quote only, never in the cart."""

    __tablename__ = "products"
    __table_args__ = (UniqueConstraint("category_id", "slug"),)

    id: Mapped[IntPk]
    sku: Mapped[str | None] = mapped_column(String(64), unique=True)
    name: Mapped[str] = mapped_column(String(200))
    slug: Mapped[str] = mapped_column(String(200))
    category_id: Mapped[BigInt] = mapped_column(
        ForeignKey("categories.id", ondelete="RESTRICT"), index=True
    )
    description: Mapped[str | None] = mapped_column(Text)
    # Ordered datasheet rows [{"label": ..., "value": ...}] (jsonb objects lose key order).
    specs: Mapped[list[Any]] = mapped_column(server_default=text("'[]'::jsonb"))
    variants: Mapped[list[Any]] = mapped_column(server_default=text("'[]'::jsonb"))
    datasheet_id: Mapped[int | None] = _image()
    enquiry_enabled: Mapped[bool] = mapped_column(server_default=text("true"))
    sort_order: Mapped[int] = mapped_column(Integer, server_default=text("0"))
    seo_id: Mapped[int | None] = _seo()
    status: Mapped[ContentStatus] = _status()

    category: Mapped[Category] = relationship(back_populates="products", lazy="raise")
    services: Mapped[list["Service"]] = relationship(
        secondary=service_products, back_populates="products", lazy="raise"
    )
    seo: Mapped[SeoMeta | None] = relationship(lazy="raise")
    datasheet: Mapped[Media | None] = relationship(lazy="raise")
    gallery: Mapped[list[Media]] = relationship(
        secondary=product_media, order_by=product_media.c.sort_order, lazy="raise"
    )


class Service(TimestampMixin, Base):
    """A build type we design, supply and install, e.g. Artificial turf."""

    __tablename__ = "services"

    id: Mapped[IntPk]
    name: Mapped[str] = mapped_column(String(120))
    slug: Mapped[str] = mapped_column(String(120), unique=True)
    group: Mapped[ServiceGroup] = mapped_column(str_enum(ServiceGroup, "group"))
    summary: Mapped[str | None] = mapped_column(Text)
    intro: Mapped[str | None] = mapped_column(Text)
    hero_image_id: Mapped[int | None] = _image()
    surface_options: Mapped[list[Any]] = mapped_column(server_default=text("'[]'::jsonb"))
    process: Mapped[list[Any]] = mapped_column(server_default=text("'[]'::jsonb"))
    brochure_id: Mapped[int | None] = _image()
    video_id: Mapped[int | None] = _image()  # uploaded installation video
    video_url: Mapped[str | None] = mapped_column(String(500))  # or a YouTube link
    sort_order: Mapped[int] = mapped_column(Integer, server_default=text("0"))
    seo_id: Mapped[int | None] = _seo()
    status: Mapped[ContentStatus] = _status()

    products: Mapped[list[Product]] = relationship(
        secondary=service_products, back_populates="services", lazy="raise"
    )
    seo: Mapped[SeoMeta | None] = relationship(lazy="raise")
    hero_image: Mapped[Media | None] = relationship(foreign_keys=[hero_image_id], lazy="raise")
    brochure: Mapped[Media | None] = relationship(foreign_keys=[brochure_id], lazy="raise")
    video: Mapped[Media | None] = relationship(foreign_keys=[video_id], lazy="raise")
    gallery: Mapped[list[Media]] = relationship(
        secondary=service_media, order_by=service_media.c.sort_order, lazy="raise"
    )
    applications: Mapped[list[Media]] = relationship(
        secondary=service_applications, order_by=service_applications.c.sort_order, lazy="raise"
    )


class Industry(TimestampMixin, Base):
    """Who we build for: schools, societies, academies ..."""

    __tablename__ = "industries"

    id: Mapped[IntPk]
    name: Mapped[str] = mapped_column(String(120))
    slug: Mapped[str] = mapped_column(String(120), unique=True)
    summary: Mapped[str | None] = mapped_column(Text)
    needs: Mapped[str | None] = mapped_column(Text)
    hero_image_id: Mapped[int | None] = _image()
    sort_order: Mapped[int] = mapped_column(Integer, server_default=text("0"))
    seo_id: Mapped[int | None] = _seo()
    status: Mapped[ContentStatus] = _status()

    seo: Mapped[SeoMeta | None] = relationship(lazy="raise")
    hero_image: Mapped[Media | None] = relationship(lazy="raise")


class Project(TimestampMixin, Base):
    __tablename__ = "projects"

    id: Mapped[IntPk]
    title: Mapped[str] = mapped_column(String(200))
    slug: Mapped[str] = mapped_column(String(200), unique=True)
    location: Mapped[str | None] = mapped_column(String(200))
    year: Mapped[int | None] = mapped_column(SmallInteger)
    client_name: Mapped[str | None] = mapped_column(String(200))
    # The client agreed to be named; the website shows client_name only then.
    client_permission: Mapped[bool] = mapped_column(server_default=text("false"))
    scope: Mapped[str | None] = mapped_column(Text)
    area_sqft: Mapped[int | None] = mapped_column(Integer)
    duration: Mapped[str | None] = mapped_column(String(100))  # e.g. "6 weeks"
    before_image_id: Mapped[int | None] = _image()
    video_id: Mapped[int | None] = _image()
    video_url: Mapped[str | None] = mapped_column(String(500))
    industry_id: Mapped[BigInt | None] = mapped_column(
        ForeignKey("industries.id", ondelete="SET NULL"), index=True
    )
    featured: Mapped[bool] = mapped_column(server_default=text("false"))
    sort_order: Mapped[int] = mapped_column(Integer, server_default=text("0"))
    seo_id: Mapped[int | None] = _seo()
    status: Mapped[ContentStatus] = _status()

    industry: Mapped[Industry | None] = relationship(lazy="raise")
    services: Mapped[list[Service]] = relationship(secondary=project_services, lazy="raise")
    products: Mapped[list[Product]] = relationship(secondary=project_products, lazy="raise")
    categories: Mapped[list[Category]] = relationship(secondary=project_categories, lazy="raise")
    seo: Mapped[SeoMeta | None] = relationship(lazy="raise")
    before_image: Mapped[Media | None] = relationship(foreign_keys=[before_image_id], lazy="raise")
    video: Mapped[Media | None] = relationship(foreign_keys=[video_id], lazy="raise")
    # The "after" photos (CRD: 5 to 8).
    gallery: Mapped[list[Media]] = relationship(
        secondary=project_media, order_by=project_media.c.sort_order, lazy="raise"
    )
