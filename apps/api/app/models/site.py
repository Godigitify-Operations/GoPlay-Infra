"""Company content edited in the admin (CRD): site settings, home sections, About page
lists, testimonials, client logos, certifications and industry packages."""

from decimal import Decimal
from typing import Any

from sqlalchemy import (
    CheckConstraint,
    Column,
    ForeignKey,
    Integer,
    Numeric,
    SmallInteger,
    String,
    Table,
    Text,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, BigInt, IntPk, TimestampMixin, str_enum
from app.models.catalogue import Category, Industry, Project
from app.models.enums import ContentStatus
from app.models.media import Media


def _media_fk() -> Mapped[int | None]:
    return mapped_column(ForeignKey("media.id", ondelete="SET NULL"))


def _status() -> Mapped[ContentStatus]:
    return mapped_column(
        str_enum(ContentStatus, "status"), server_default=ContentStatus.DRAFT.value, index=True
    )


def _order() -> Mapped[int]:
    return mapped_column(Integer, server_default=text("0"))


# Ordered photo lists on the site settings row, by section ("team", "office").
site_gallery = Table(
    "site_gallery",
    Base.metadata,
    Column("section", String(30), primary_key=True),
    Column("media_id", ForeignKey("media.id", ondelete="CASCADE"), primary_key=True),
    Column("sort_order", Integer, nullable=False, server_default=text("0")),
)


class SiteSettings(TimestampMixin, Base):
    """One row (id = 1): contact details, social links, stats and page text that the
    whole site uses. Empty values show a TODO(content) marker on the website."""

    __tablename__ = "site_settings"
    __table_args__ = (
        CheckConstraint("id = 1", name="single_row"),
        CheckConstraint("google_rating IS NULL OR google_rating BETWEEN 1 AND 5", name="rating"),
    )

    id: Mapped[IntPk]
    # Brand
    logo_id: Mapped[int | None] = _media_fk()
    logo_dark_id: Mapped[int | None] = _media_fk()
    # Contact
    phone: Mapped[str | None] = mapped_column(String(30))
    whatsapp: Mapped[str | None] = mapped_column(String(20))  # digits with country code
    email: Mapped[str | None] = mapped_column(String(254))
    address: Mapped[str | None] = mapped_column(Text)
    hours: Mapped[str | None] = mapped_column(String(200))
    map_url: Mapped[str | None] = mapped_column(String(2048))  # Google Maps embed link
    gstin: Mapped[str | None] = mapped_column(String(15))
    # Social
    facebook_url: Mapped[str | None] = mapped_column(String(500))
    instagram_url: Mapped[str | None] = mapped_column(String(500))
    linkedin_url: Mapped[str | None] = mapped_column(String(500))
    youtube_url: Mapped[str | None] = mapped_column(String(500))
    x_url: Mapped[str | None] = mapped_column(String(500))
    # Stats and promises
    year_established: Mapped[int | None] = mapped_column(SmallInteger)
    projects_completed: Mapped[int | None] = mapped_column(Integer)
    states_covered: Mapped[int | None] = mapped_column(SmallInteger)
    google_rating: Mapped[Decimal | None] = mapped_column(Numeric(2, 1))
    google_review_count: Mapped[int | None] = mapped_column(Integer)
    google_reviews_url: Mapped[str | None] = mapped_column(String(1000))
    free_site_visit_cities: Mapped[str | None] = mapped_column(Text)
    response_time: Mapped[str | None] = mapped_column(String(200))
    warranty: Mapped[str | None] = mapped_column(Text)
    # Home page
    home_hero_image_id: Mapped[int | None] = _media_fk()
    # About page
    about_hero_image_id: Mapped[int | None] = _media_fk()
    about_intro: Mapped[str | None] = mapped_column(Text)
    vision: Mapped[str | None] = mapped_column(Text)
    mission: Mapped[str | None] = mapped_column(Text)

    logo: Mapped[Media | None] = relationship(foreign_keys=[logo_id], lazy="raise")
    logo_dark: Mapped[Media | None] = relationship(foreign_keys=[logo_dark_id], lazy="raise")
    home_hero_image: Mapped[Media | None] = relationship(
        foreign_keys=[home_hero_image_id], lazy="raise"
    )
    about_hero_image: Mapped[Media | None] = relationship(
        foreign_keys=[about_hero_image_id], lazy="raise"
    )


class HomeSport(TimestampMixin, Base):
    """The main sports shown on the home page (CRD: 8 photos), each linking to a category."""

    __tablename__ = "home_sports"

    id: Mapped[IntPk]
    name: Mapped[str] = mapped_column(String(120))
    category_id: Mapped[BigInt | None] = mapped_column(
        ForeignKey("categories.id", ondelete="SET NULL")
    )
    image_id: Mapped[int | None] = _media_fk()
    sort_order: Mapped[int] = _order()
    status: Mapped[ContentStatus] = _status()

    category: Mapped[Category | None] = relationship(lazy="raise")
    image: Mapped[Media | None] = relationship(lazy="raise")


class Testimonial(TimestampMixin, Base):
    """A client quote. Shown on the home page, and on its project or industry page."""

    __tablename__ = "testimonials"
    __table_args__ = (CheckConstraint("rating IS NULL OR rating BETWEEN 1 AND 5", name="rating"),)

    id: Mapped[IntPk]
    name: Mapped[str] = mapped_column(String(120))
    role: Mapped[str | None] = mapped_column(String(120))  # e.g. Principal
    organisation: Mapped[str | None] = mapped_column(String(200))
    quote: Mapped[str] = mapped_column(Text)
    rating: Mapped[int | None] = mapped_column(SmallInteger)
    photo_id: Mapped[int | None] = _media_fk()
    project_id: Mapped[BigInt | None] = mapped_column(
        ForeignKey("projects.id", ondelete="SET NULL"), index=True
    )
    industry_id: Mapped[BigInt | None] = mapped_column(
        ForeignKey("industries.id", ondelete="SET NULL"), index=True
    )
    show_on_home: Mapped[bool] = mapped_column(server_default=text("false"))
    sort_order: Mapped[int] = _order()
    status: Mapped[ContentStatus] = _status()

    photo: Mapped[Media | None] = relationship(lazy="raise")
    project: Mapped[Project | None] = relationship(lazy="raise")
    industry: Mapped[Industry | None] = relationship(lazy="raise")


class ClientLogo(TimestampMixin, Base):
    __tablename__ = "client_logos"

    id: Mapped[IntPk]
    name: Mapped[str] = mapped_column(String(200))
    logo_id: Mapped[int | None] = _media_fk()
    website_url: Mapped[str | None] = mapped_column(String(500))
    sort_order: Mapped[int] = _order()
    status: Mapped[ContentStatus] = _status()

    logo: Mapped[Media | None] = relationship(lazy="raise")


class Certification(TimestampMixin, Base):
    """A certificate or standard. CRD: a claim is published only with its certificate,
    so publishing needs the certificate file or image."""

    __tablename__ = "certifications"

    id: Mapped[IntPk]
    name: Mapped[str] = mapped_column(String(200))
    issuer: Mapped[str | None] = mapped_column(String(200))
    summary: Mapped[str | None] = mapped_column(Text)
    image_id: Mapped[int | None] = _media_fk()
    document_id: Mapped[int | None] = _media_fk()
    sort_order: Mapped[int] = _order()
    status: Mapped[ContentStatus] = _status()

    image: Mapped[Media | None] = relationship(foreign_keys=[image_id], lazy="raise")
    document: Mapped[Media | None] = relationship(foreign_keys=[document_id], lazy="raise")


class Leader(TimestampMixin, Base):
    """Leadership team on the About page (CRD: 4 to 6 people)."""

    __tablename__ = "leaders"

    id: Mapped[IntPk]
    name: Mapped[str] = mapped_column(String(120))
    role: Mapped[str] = mapped_column(String(120))
    bio: Mapped[str | None] = mapped_column(Text)
    photo_id: Mapped[int | None] = _media_fk()
    linkedin_url: Mapped[str | None] = mapped_column(String(500))
    sort_order: Mapped[int] = _order()
    status: Mapped[ContentStatus] = _status()

    photo: Mapped[Media | None] = relationship(lazy="raise")


class Milestone(TimestampMixin, Base):
    """A year on the About page timeline."""

    __tablename__ = "milestones"

    id: Mapped[IntPk]
    year: Mapped[int] = mapped_column(SmallInteger)
    title: Mapped[str] = mapped_column(String(200))
    text: Mapped[str | None] = mapped_column(Text)
    image_id: Mapped[int | None] = _media_fk()
    sort_order: Mapped[int] = _order()
    status: Mapped[ContentStatus] = _status()

    image: Mapped[Media | None] = relationship(lazy="raise")


class IndustryPackage(TimestampMixin, Base):
    """A package offered to one industry, e.g. "School playground starter"."""

    __tablename__ = "industry_packages"

    id: Mapped[IntPk]
    industry_id: Mapped[BigInt] = mapped_column(
        ForeignKey("industries.id", ondelete="CASCADE"), index=True
    )
    name: Mapped[str] = mapped_column(String(200))
    summary: Mapped[str | None] = mapped_column(Text)
    items: Mapped[list[Any]] = mapped_column(server_default=text("'[]'::jsonb"))  # what's included
    image_id: Mapped[int | None] = _media_fk()
    sort_order: Mapped[int] = _order()
    status: Mapped[ContentStatus] = _status()

    industry: Mapped[Industry] = relationship(lazy="raise")
    image: Mapped[Media | None] = relationship(lazy="raise")
