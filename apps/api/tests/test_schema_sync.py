"""Prisma (packages/db) owns the schema; the SQLAlchemy models must match it."""

from alembic.autogenerate import compare_metadata
from alembic.migration import MigrationContext
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

import app.models  # noqa: F401
from app.db.base import Base
from tests.conftest import migration_files
from tests.db_utils import run_in_session


def test_migrations_exist_in_order() -> None:
    names = [p.parent.name for p in migration_files()]
    assert names and names[0] == "0_init", names


def test_models_match_database(migrated_db: str) -> None:
    """Fails when schema.prisma (via its migrations) and app/models differ.

    Changed a table? Edit packages/db/prisma/schema.prisma, run `pnpm db:migrate`,
    then update the matching model in app/models, or the other way round.
    """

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
