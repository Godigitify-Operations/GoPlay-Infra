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

    # Public site origin. Writes are refused when a browser's Origin header differs.
    site_url: str = "http://localhost:3000"
    # Header the hosting provider sets to the visitor's IP (e.g. x-real-ip, or
    # x-forwarded-for: its right-most entry is used). Empty = the direct peer IP.
    # Only safe when the API can't be reached except through Next.js.
    client_ip_header: str = ""

    session_secret: SecretStr | None = None
    admin_session_hours: int = 12
    # Shared secret for calls from the Next.js server (UploadThing callback) to the API.
    internal_api_secret: SecretStr | None = None
    uploadthing_token: SecretStr | None = None
    brevo_api_key: SecretStr | None = None
    payment_key_id: str | None = None
    payment_key_secret: SecretStr | None = None
    payment_webhook_secret: SecretStr | None = None
    # Cloudflare Turnstile. Empty = CAPTCHA off, allowed only in local and test.
    captcha_secret: SecretStr | None = None

    # Email (Brevo). Without BREVO_API_KEY (local), emails are written to the log.
    email_from: str = "no-reply@goplayinfra.com"  # TODO(client): confirm sender address
    email_from_name: str = "GoPlay Infra"
    # Who gets new-enquiry alerts; comma-separated.
    team_email: str = "team@goplayinfra.com"  # TODO(client): confirm inbox

    # Where the worker reaches the Next.js server to refresh cached pages.
    web_internal_url: str = "http://localhost:3000"

    @field_validator(
        "session_secret",
        "internal_api_secret",
        "uploadthing_token",
        "brevo_api_key",
        "payment_key_id",
        "payment_key_secret",
        "payment_webhook_secret",
        "captcha_secret",
        mode="before",
    )
    @classmethod
    def blank_is_unset(cls, value: object) -> object:
        """`KEY=` in .env means "not set", not an empty secret."""
        if isinstance(value, str) and not value.strip():
            return None
        return value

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
    def team_emails(self) -> list[str]:
        return [e.strip() for e in self.team_email.split(",") if e.strip()]

    @property
    def captcha_required(self) -> bool:
        return self.environment in ("staging", "production")

    @property
    def secure_cookies(self) -> bool:
        """Secure cookies need HTTPS; local http (Safari) and tests can't send them."""
        return self.environment in ("staging", "production")

    def require_session_secret(self) -> bytes:
        if self.session_secret is None or len(self.session_secret.get_secret_value()) < 32:
            raise RuntimeError("SESSION_SECRET must be set (at least 32 characters)")
        return self.session_secret.get_secret_value().encode()

    @property
    def docs_enabled(self) -> bool:
        """OpenAPI docs are served everywhere except production."""
        return self.environment != "production"


@lru_cache
def get_settings() -> Settings:
    return Settings()
