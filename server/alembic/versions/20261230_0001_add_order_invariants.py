"""Add order invariant constraints

Revision ID: 20261230_0001
Revises:
"""

from alembic import op

revision = "20261230_0001"
down_revision = "20261230_0000"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(
        """
        ALTER TABLE orders
        ADD CONSTRAINT ck_orders_total_paise_non_negative
        CHECK (total_paise >= 0)
        """
    )
    op.execute(
        """
        ALTER TABLE orders
        ADD CONSTRAINT ck_orders_paid_status_requires_paid_at
        CHECK (status::text NOT IN ('paid', 'packed', 'shipped', 'delivered')
               OR paid_at IS NOT NULL)
        """
    )
    op.execute(
        """
        ALTER TABLE orders
        ADD CONSTRAINT ck_orders_dispatched_status_requires_dispatch_at
        CHECK (status::text NOT IN ('shipped', 'delivered')
               OR dispatch_at IS NOT NULL)
        """
    )
    op.execute(
        """
        ALTER TABLE orders
        ADD CONSTRAINT ck_orders_paid_at_after_created_at
        CHECK (paid_at IS NULL OR paid_at >= created_at)
        """
    )
    op.execute(
        """
        ALTER TABLE orders
        ADD CONSTRAINT ck_orders_dispatch_at_after_created_at
        CHECK (dispatch_at IS NULL OR dispatch_at >= created_at)
        """
    )
    op.execute(
        """
        ALTER TABLE orders
        ADD CONSTRAINT ck_orders_dispatch_at_after_paid_at
        CHECK (dispatch_at IS NULL OR paid_at IS NULL OR dispatch_at >= paid_at)
        """
    )
    op.execute(
        """
        ALTER TABLE orders
        ADD CONSTRAINT ck_orders_refunded_status_requires_paid_at
        CHECK (status::text != 'refunded' OR paid_at IS NOT NULL)
        """
    )


def downgrade() -> None:
    for name in (
        "ck_orders_refunded_status_requires_paid_at",
        "ck_orders_dispatch_at_after_paid_at",
        "ck_orders_dispatch_at_after_created_at",
        "ck_orders_paid_at_after_created_at",
        "ck_orders_dispatched_status_requires_dispatch_at",
        "ck_orders_paid_status_requires_paid_at",
        "ck_orders_total_paise_non_negative",
    ):
        op.execute(f"ALTER TABLE orders DROP CONSTRAINT IF EXISTS {name}")
