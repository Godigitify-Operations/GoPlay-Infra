"""Declarative base for the generated models (prisma/models.py). No tables are defined
here: the schema is prisma/schema.prisma."""

from enum import StrEnum

from sqlalchemy import Enum
from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    pass


def str_enum[E: StrEnum](enum_cls: type[E], name: str) -> Enum:
    """An enum stored as text. The CHECK constraint is in the Prisma migration."""
    return Enum(
        enum_cls,
        name=name,
        native_enum=False,
        create_constraint=False,
        length=32,
        values_callable=lambda e: [m.value for m in e],
        validate_strings=True,
    )
