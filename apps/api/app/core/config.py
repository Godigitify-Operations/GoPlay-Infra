"""Settings read from environment variables (see the repo's .env.example).

Secrets only ever come from the server environment, never from code or the browser.
"""

from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

# The repo-root .env (local dev). Real environment variables always win, and in
# Docker or production the file simply doesn't exist.
_PARENTS = Path(__file__).resolve().parents
_REPO_ENV = (_PARENTS[4] if len(_PARENTS) > 4 else _PARENTS[-1]) / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=(_REPO_ENV, ".env"), extra="ignore")

    environment: Literal["local", "test", "staging", "production"] = "local"
    app_version: str = "0.1.0"

    # Database (used from step 2). DATABASE_URL = Supabase pooler (6543),
    # DIRECT_URL = direct connection (5432) for Alembic migrations.
    database_url: SecretStr | None = None
    direct_url: SecretStr | None = None

    session_secret: SecretStr | None = None
    uploadthing_token: SecretStr | None = None
    brevo_api_key: SecretStr | None = None
    payment_key_id: str | None = None
    payment_key_secret: SecretStr | None = None
    payment_webhook_secret: SecretStr | None = None
    captcha_secret: SecretStr | None = None

    @field_validator("database_url", "direct_url", mode="before")
    @classmethod
    def use_asyncpg_driver(cls, value: object) -> object:
        """Accept the plain postgres:// URLs Supabase shows and switch them to asyncpg."""
        if isinstance(value, str):
            if not value:
                return None
            for prefix in ("postgresql://", "postgres://"):
                if value.startswith(prefix):
                    return "postgresql+asyncpg://" + value.removeprefix(prefix)
        return value

    @property
    def docs_enabled(self) -> bool:
        """OpenAPI docs are served everywhere except production."""
        return self.environment != "production"


@lru_cache
def get_settings() -> Settings:
    return Settings()
