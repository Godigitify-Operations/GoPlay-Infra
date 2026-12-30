"""Create initial enquiries and orders tables

Revision ID: 20261230_0000
Revises:
"""

import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

from alembic import op

revision = "20261230_0000"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(
        """
        DO $$
        BEGIN
            IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'enquiry_status') THEN
                CREATE TYPE enquiry_status AS ENUM (
                    'new', 'contacted', 'site_visit', 'quoted', 'won', 'lost'
                );
            END IF;
            IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'order_status') THEN
                CREATE TYPE order_status AS ENUM (
                    'pending_payment', 'paid', 'packed', 'shipped',
                    'delivered', 'cancelled', 'return_requested', 'refunded'
                );
            END IF;
        END $$;
        """
    )

    enquiry_status = postgresql.ENUM(
        "new",
        "contacted",
        "site_visit",
        "quoted",
        "won",
        "lost",
        name="enquiry_status",
        create_type=False,
    )
    order_status = postgresql.ENUM(
        "pending_payment",
        "paid",
        "packed",
        "shipped",
        "delivered",
        "cancelled",
        "return_requested",
        "refunded",
        name="order_status",
        create_type=False,
    )

    op.create_table(
        "enquiries",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("enquiry_no", sa.String(length=32), nullable=False, unique=True),
        sa.Column("contact_name", sa.String(length=160), nullable=False),
        sa.Column("phone", sa.String(length=32), nullable=True),
        sa.Column("email", sa.String(length=255), nullable=True),
        sa.Column("location", sa.String(length=160), nullable=False, server_default=""),
        sa.Column("sport", sa.String(length=160), nullable=False, server_default=""),
        sa.Column("message", sa.Text(), nullable=True),
        sa.Column("status", enquiry_status, nullable=False, server_default="new"),
        sa.Column("follow_up_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("site_visit_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
    )
    op.create_index("ix_enquiries_status", "enquiries", ["status"])
    op.create_index("ix_enquiries_created_at_desc", "enquiries", ["created_at"])
    op.create_index("ix_enquiries_follow_up_at", "enquiries", ["follow_up_at"])
    op.create_index("ix_enquiries_site_visit_at", "enquiries", ["site_visit_at"])

    op.create_table(
        "orders",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("order_no", sa.String(length=32), nullable=False, unique=True),
        sa.Column("customer_name", sa.String(length=160), nullable=False),
        sa.Column("total_paise", sa.BigInteger(), nullable=False),
        sa.Column("status", order_status, nullable=False, server_default="pending_payment"),
        sa.Column("paid_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("dispatch_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
    )
    op.create_index("ix_orders_status", "orders", ["status"])
    op.create_index("ix_orders_created_at_desc", "orders", ["created_at"])
    op.create_index("ix_orders_paid_at", "orders", ["paid_at"])
    op.create_index("ix_orders_dispatch_at", "orders", ["dispatch_at"])


def downgrade() -> None:
    op.drop_table("orders")
    op.drop_table("enquiries")
    op.execute("DROP TYPE IF EXISTS order_status")
    op.execute("DROP TYPE IF EXISTS enquiry_status")
