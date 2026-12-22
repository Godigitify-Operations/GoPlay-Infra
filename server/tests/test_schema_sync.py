"""schema.prisma is the only place tables are defined: the generated models.py and the
migrated database must both match it."""

import re

from alembic.autogenerate import compare_metadata
from alembic.migration import MigrationContext
from sqlalchemy import Enum, text
from sqlalchemy.ext.asyncio import AsyncSession

import prisma.models  # noqa: F401
from app.db.base import Base
from prisma.generate import OUTPUT, SCHEMA, render
from tests.conftest import migration_files
from tests.db_utils import run_in_session


def test_models_are_generated_from_schema() -> None:
    """Fails when schema.prisma changed: run `pnpm generate` in server/prisma."""
    assert OUTPUT.read_text() == render(SCHEMA.read_text())


def test_migrations_exist_in_order() -> None:
    names = [p.parent.name for p in migration_files()]
    assert names and names[0] == "0_init", names


def test_models_match_database(migrated_db: str) -> None:
    """Fails when schema.prisma has a change without a migration (`pnpm migrate:new`)."""

    async def diff(session: AsyncSession) -> list[object]:
        conn = await session.connection()
        result: list[object] = await conn.run_sync(
            lambda sync_conn: compare_metadata(
                MigrationContext.configure(
                    sync_conn,
                    opts={
                        "compare_type": True,
                        "compare_server_default": True,
                        # Prisma's own bookkeeping table is not a model.
                        "include_name": lambda name, kind, _parent: (
                            not (kind == "table" and name == "_prisma_migrations")
                        ),
                    },
                ),
                Base.metadata,
            )
        )
        return result

    assert run_in_session(migrated_db, diff) == []


def test_rls_enabled_on_every_table(migrated_db: str) -> None:
    """Every table needs `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` in its migration."""

    async def tables_without_rls(session: AsyncSession) -> list[str]:
        rows = await session.execute(
            text(
                "SELECT c.relname FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace "
                "WHERE n.nspname = 'public' AND c.relkind = 'r' AND NOT c.relrowsecurity "
                "AND c.relname <> '_prisma_migrations'"
            )
        )
        return [r[0] for r in rows]

    assert run_in_session(migrated_db, tables_without_rls) == []


def test_enum_values_match_the_check_constraints(migrated_db: str) -> None:
    """Each `// @enum` list in schema.prisma equals the CHECK in the migrations."""

    async def checks(session: AsyncSession) -> dict[str, str]:
        rows = await session.execute(
            text(
                "SELECT conname, pg_get_constraintdef(oid) FROM pg_constraint "
                "WHERE contype = 'c' AND connamespace = 'public'::regnamespace"
            )
        )
        return {row[0]: row[1] for row in rows}

    found = run_in_session(migrated_db, checks)
    for table in Base.metadata.tables.values():
        for column in table.columns:
            if isinstance(column.type, Enum):
                name = f"ck_{table.name}_{column.name}"
                assert name in found, f"{name} is missing: add the CHECK to a migration"
                assert set(re.findall(r"'([^']*)'", found[name])) == set(column.type.enums), name
