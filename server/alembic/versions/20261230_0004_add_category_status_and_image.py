"""Add status and image_url to categories

Revision ID: 20261230_0004
Revises: 20261230_0003
"""

import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

from alembic import op

revision = "20261230_0004"
down_revision = "20261230_0003"
branch_labels = None
depends_on = None


def upgrade() -> None:
    category_status = postgresql.ENUM(
        "published",
        "hidden",
        name="category_status",
        create_type=False,
    )
    op.execute(
        """
        DO $$
        BEGIN
            IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'category_status') THEN
                CREATE TYPE category_status AS ENUM ('published', 'hidden');
            END IF;
        END $$;
        """
    )

    op.add_column(
        "categories",
        sa.Column("image_url", sa.Text(), nullable=False, server_default=""),
    )
    op.add_column(
        "categories",
        sa.Column(
            "status",
            category_status,
            nullable=False,
            server_default="published",
        ),
    )
    op.create_index("ix_categories_status", "categories", ["status"])


def downgrade() -> None:
    op.drop_index("ix_categories_status", table_name="categories")
    op.drop_column("categories", "status")
    op.drop_column("categories", "image_url")
    op.execute("DROP TYPE IF EXISTS category_status")
