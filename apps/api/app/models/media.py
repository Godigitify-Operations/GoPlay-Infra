"""Uploaded files (UploadThing) and per-page SEO data."""

from sqlalchemy import BigInteger, ForeignKey, Integer, String, Text, text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, BigInt, IntPk, TimestampMixin, str_enum
from app.models.enums import MediaType


class Media(TimestampMixin, Base):
    __tablename__ = "media"

    id: Mapped[IntPk]
    file_key: Mapped[str] = mapped_column(String(255), unique=True)  # UploadThing key
    url: Mapped[str] = mapped_column(String(1024))
    file_name: Mapped[str | None] = mapped_column(String(255))  # original name, for the library
    # Folder path, e.g. "products/cricket/cricket-turf" (see app/core/media_folders.py).
    folder: Mapped[str] = mapped_column(String(200), server_default="misc", index=True)
    type: Mapped[MediaType] = mapped_column(str_enum(MediaType, "type"))
    mime_type: Mapped[str] = mapped_column(String(127))
    size_bytes: Mapped[int] = mapped_column(BigInteger)
    alt: Mapped[str | None] = mapped_column(String(300))
    width: Mapped[int | None] = mapped_column(Integer)
    height: Mapped[int | None] = mapped_column(Integer)
    uploaded_by_id: Mapped[BigInt | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL")
    )


class SeoMeta(TimestampMixin, Base):
    __tablename__ = "seo_meta"

    id: Mapped[IntPk]
    title: Mapped[str | None] = mapped_column(String(70))
    description: Mapped[str | None] = mapped_column(Text)
    og_image_id: Mapped[BigInt | None] = mapped_column(ForeignKey("media.id", ondelete="SET NULL"))
    canonical: Mapped[str | None] = mapped_column(String(1024))
    noindex: Mapped[bool] = mapped_column(server_default=text("false"))

    og_image: Mapped[Media | None] = relationship(lazy="raise")
