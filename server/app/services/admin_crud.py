"""Shared helpers for the admin create/edit/delete routes."""

from collections.abc import Sequence
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import Select, Table, delete, func, insert, select, update
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import DeclarativeBase

from app.schemas.common import SeoIn
from prisma.models import Redirect, SeoMeta

MAX_PAGE_SIZE = 100


async def paginate[T](
    db: AsyncSession, stmt: Select[T], page: int, page_size: int
) -> tuple[list[T], int]:
    page = max(page, 1)
    page_size = min(max(page_size, 1), MAX_PAGE_SIZE)
    total = (
        await db.execute(select(func.count()).select_from(stmt.order_by(None).subquery()))
    ).scalar_one()
    rows = (await db.execute(stmt.limit(page_size).offset((page - 1) * page_size))).scalars()
    return list(rows), total


async def get_or_404[M: DeclarativeBase](
    db: AsyncSession, model: type[M], entity_id: int, *options: Any
) -> M:
    # populate_existing: reload even if the object is already in the session, so
    # the eager-load options apply (e.g. right after a create).
    obj = await db.get(model, entity_id, options=list(options), populate_existing=bool(options))
    if obj is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"{model.__name__} not found")
    return obj


def _conflict_message(exc: IntegrityError) -> str:
    text = str(exc.orig)
    if "slug" in text:
        return "This slug is already used. Choose another one."
    if "sku" in text:
        return "This SKU is already used."
    if "foreign key" in text and "still referenced" in text:
        return "This item is still used elsewhere, so it can't be deleted."
    if "foreign key" in text:
        return "A linked item doesn't exist any more. Reload and try again."
    return "This change conflicts with existing data."


async def commit_or_409(db: AsyncSession) -> None:
    try:
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, _conflict_message(exc)) from exc


async def flush_or_409(db: AsyncSession) -> None:
    """Send pending inserts now (to get the new id); a duplicate slug becomes a 409."""
    try:
        await db.flush()
    except IntegrityError as exc:
        await db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, _conflict_message(exc)) from exc


async def ensure_exist(
    db: AsyncSession, model: type[DeclarativeBase], ids: Sequence[int | None], field: str
) -> None:
    """422 if any id doesn't exist, so the admin sees which field is wrong."""
    wanted = {i for i in ids if i is not None}
    if not wanted:
        return
    id_col = model.__table__.c.id
    found = set((await db.execute(select(id_col).where(id_col.in_(wanted)))).scalars())
    missing = sorted(wanted - found)
    if missing:
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_CONTENT,
            [{"loc": ["body", field], "msg": f"Unknown id(s): {missing}", "type": "missing"}],
        )


async def save_seo(db: AsyncSession, seo_id: int | None, seo: SeoIn) -> int | None:
    """Create, update or keep the SeoMeta row; returns its id (None if all empty)."""
    values = seo.model_dump()
    is_empty = not any(v for k, v in values.items() if k != "noindex") and not seo.noindex
    if seo_id is None:
        if is_empty:
            return None
        return (
            await db.execute(insert(SeoMeta).values(**values).returning(SeoMeta.id))
        ).scalar_one()
    await db.execute(update(SeoMeta).where(SeoMeta.id == seo_id).values(**values))
    return seo_id


async def replace_links(
    db: AsyncSession,
    table: Table,
    owner_col: str,
    owner_id: int,
    target_col: str,
    target_ids: Sequence[int],
) -> None:
    """Replace a many-to-many list. Keeps the given order when the table has sort_order."""
    await db.execute(delete(table).where(table.c[owner_col] == owner_id))
    unique_ids = list(dict.fromkeys(target_ids))
    if not unique_ids:
        return
    ordered = "sort_order" in table.c
    rows = [
        {owner_col: owner_id, target_col: tid, **({"sort_order": i} if ordered else {})}
        for i, tid in enumerate(unique_ids)
    ]
    await db.execute(insert(table), rows)


async def linked_ids(
    db: AsyncSession, table: Table, owner_col: str, owner_id: int, target_col: str
) -> list[int]:
    order = table.c["sort_order"] if "sort_order" in table.c else table.c[target_col]
    result = await db.execute(
        select(table.c[target_col]).where(table.c[owner_col] == owner_id).order_by(order)
    )
    return list(result.scalars())


async def redirect_moved_url(db: AsyncSession, old_path: str, new_path: str) -> None:
    """A published page moved: send its old URL (and anything pointing at it) to the new one."""
    if old_path == new_path:
        return
    # The new URL is live: it must not redirect anywhere.
    await db.execute(delete(Redirect).where(Redirect.from_path == new_path))
    # No chains: redirects that pointed at the old URL now point at the new one.
    await db.execute(update(Redirect).where(Redirect.to_path == old_path).values(to_path=new_path))
    stmt = pg_insert(Redirect).values(from_path=old_path, to_path=new_path, code=301)
    await db.execute(
        stmt.on_conflict_do_update(index_elements=["from_path"], set_={"to_path": new_path})
    )


def snapshot(obj: object, fields: Sequence[str]) -> dict[str, Any]:
    return {f: getattr(obj, f) for f in fields}
