"""
Application Configuration Module.

Uses pydantic-settings to load environment variables from .env file
with validation and type coercion.
"""

from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import field_validator
import json


class Settings(BaseSettings):
    """
    Application settings loaded from environment variables.

    All configuration values are validated at startup to ensure
    the application is properly configured.
    """

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # --- Database ---
    DATABASE_URL: str = "sqlite+aiosqlite:///./cipher_room.db"

    # --- Security ---
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # --- Server ---
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    DEBUG: bool = False

# --- CORS ---
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ]

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: str | List[str]) -> List[str]:
        """Allow CORS_ORIGINS to be passed as a JSON string in env.
        Always ensures both localhost and 127.0.0.1 variants are present.
        """
        origins: List[str]
        if isinstance(value, str):
            try:
                origins = json.loads(value)
            except json.JSONDecodeError:
                origins = [origin.strip() for origin in value.split(",")]
        else:
            origins = value

        # Always include both localhost and 127.0.0.1 variants
        extra = []
        for origin in origins:
            host = origin.replace("localhost", "127.0.0.1")
            if host != origin and host not in origins:
                extra.append(host)
            host2 = origin.replace("127.0.0.1", "localhost")
            if host2 != origin and host2 not in origins:
                extra.append(host2)
        origins.extend(extra)

        return origins

    @field_validator("SECRET_KEY")
    @classmethod
    def validate_secret_key(cls, value: str) -> str:
        """Ensure secret key is at least 32 characters."""
        if len(value) < 32:
            raise ValueError(
                "SECRET_KEY must be at least 32 characters long"
            )
        return value

    @field_validator("ACCESS_TOKEN_EXPIRE_MINUTES")
    @classmethod
    def validate_access_token_expiry(cls, value: int) -> int:
        """Ensure access token expiry is reasonable."""
        if value < 1 or value > 60:
            raise ValueError(
                "ACCESS_TOKEN_EXPIRE_MINUTES must be between 1 and 60"
            )
        return value

    @property
    def is_sqlite(self) -> bool:
        """Check if using SQLite database."""
        return "sqlite" in self.DATABASE_URL

    @property
    def is_async(self) -> bool:
        """Check if using async database driver."""
        return "+" in self.DATABASE_URL


# Global settings instance
settings = Settings()

