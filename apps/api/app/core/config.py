"""Settings read from environment variables (see the repo's .env.example).

Secrets only ever come from the server environment, never from code or the browser.
"""

from functools import lru_cache
from typing import Literal

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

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

    @property
    def docs_enabled(self) -> bool:
        """OpenAPI docs are served everywhere except production."""
        return self.environment != "production"


@lru_cache
def get_settings() -> Settings:
    return Settings()
