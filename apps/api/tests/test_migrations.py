from alembic import command
from alembic.autogenerate import compare_metadata
from alembic.migration import MigrationContext
from alembic.script import ScriptDirectory
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

import app.models  # noqa: F401
from app.db.base import Base
from tests.conftest import alembic_config
from tests.db_utils import run_in_session


def test_single_head() -> None:
    heads = ScriptDirectory.from_config(alembic_config()).get_heads()
    assert len(heads) == 1, f"Multiple Alembic heads, merge them: {heads}"


def test_models_match_migrations(migrated_db: str) -> None:
    """Fails if a model changed without a migration (`alembic revision --autogenerate`)."""

    async def diff(session: AsyncSession) -> list[object]:
        conn = await session.connection()
        result: list[object] = await conn.run_sync(
            lambda sync_conn: compare_metadata(
                MigrationContext.configure(
                    sync_conn, opts={"compare_type": True, "compare_server_default": True}
                ),
                Base.metadata,
            )
        )
        return result

    assert run_in_session(migrated_db, diff) == []


def test_rls_enabled_on_every_table(migrated_db: str) -> None:
    async def tables_without_rls(session: AsyncSession) -> list[str]:
        rows = await session.execute(
            text(
                "SELECT c.relname FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace "
                "WHERE n.nspname = 'public' AND c.relkind = 'r' AND NOT c.relrowsecurity"
            )
        )
        return [r[0] for r in rows]

    assert run_in_session(migrated_db, tables_without_rls) == []


def test_downgrade_and_upgrade_again(migrated_db: str) -> None:
    config = alembic_config()
    command.downgrade(config, "base")
    command.upgrade(config, "head")
