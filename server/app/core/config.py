from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    app_name: str = "GoPlay Infra API"
    app_version: str = "0.1.0"
    app_env: str = Field(default="development", alias="APP_ENV")
    api_v1_prefix: str = "/api/v1"
    app_timezone: str = Field(default="Asia/Kolkata", alias="APP_TIMEZONE")

    database_url: str = Field(
        default="postgresql+asyncpg://postgres:postgres@localhost:5432/goplay",
        alias="DATABASE_URL",
    )

    # Ed25519 PEM public key matching Next.js INTERNAL_JWT_PRIVATE_KEY.
    internal_jwt_public_key: str = Field(default="", alias="INTERNAL_JWT_PUBLIC_KEY")
    internal_jwt_issuer: str = Field(default="goplay-client", alias="INTERNAL_JWT_ISSUER")
    internal_jwt_audience: str = Field(default="goplay-server", alias="INTERNAL_JWT_AUDIENCE")

    cron_secret: str = Field(default="", alias="CRON_SECRET")

    dashboard_default_recent_limit: int = 12
    dashboard_max_recent_limit: int = 50

    @property
    def async_database_url(self) -> str:
        url = self.database_url.strip()
        if url.startswith("postgres://"):
            return url.replace("postgres://", "postgresql+asyncpg://", 1)
        if url.startswith("postgresql://") and "+asyncpg" not in url:
            return url.replace("postgresql://", "postgresql+asyncpg://", 1)
        return url


@lru_cache
def get_settings() -> Settings:
    return Settings()
