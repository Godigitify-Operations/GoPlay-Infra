from app.db.session import engine_options

POOLER = "postgresql+asyncpg://u:p@aws-1-x.pooler.supabase.com:6543/postgres?ssl=require"
SESSION = "postgresql+asyncpg://u:p@aws-1-x.pooler.supabase.com:5432/postgres?ssl=require"


def test_transaction_pooler_disables_every_statement_cache() -> None:
    args = engine_options(POOLER, environment="local")["connect_args"]
    assert args["statement_cache_size"] == 0  # asyncpg
    assert args["prepared_statement_cache_size"] == 0  # SQLAlchemy's adapter
    assert args["prepared_statement_name_func"]() != args["prepared_statement_name_func"]()


def test_other_ports_keep_the_caches() -> None:
    assert "connect_args" not in engine_options(SESSION, environment="local")
