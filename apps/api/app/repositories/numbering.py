"""Human-readable reference numbers: GP-ENQ-0001, GP-ORD-0001.

Taken from Postgres sequences, so two requests at the same moment never get
the same number. A number used by a rolled-back transaction is skipped, which
is fine for references.
"""

from enum import StrEnum

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession


class NumberKind(StrEnum):
    ENQUIRY = "enquiry"
    ORDER = "order"


_SEQUENCES = {
    NumberKind.ENQUIRY: ("enquiry_reference_seq", "GP-ENQ-"),
    NumberKind.ORDER: ("order_no_seq", "GP-ORD-"),
}


def format_number(prefix: str, n: int) -> str:
    """At least 4 digits; grows naturally after 9999 (GP-ENQ-10000)."""
    return f"{prefix}{n:04d}"


async def next_number(session: AsyncSession, kind: NumberKind) -> str:
    sequence, prefix = _SEQUENCES[kind]
    value = (await session.execute(text(f"SELECT nextval('{sequence}')"))).scalar_one()
    return format_number(prefix, int(value))
