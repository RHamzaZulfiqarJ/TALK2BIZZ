from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "TALK2BIZZ"

    # "production" disables development-only tools such as the seed command.
    app_env: Literal["development", "test", "production"] = "development"

    database_url: str

    # Origins allowed to call the API with cookies (the Next.js client).
    cors_origins: list[str] = ["http://localhost:3000"]

    # Session cookie. Set SESSION_COOKIE_SECURE=true when served over HTTPS.
    session_cookie_name: str = "session_token"
    session_cookie_secure: bool = False
    session_hours: int = 24

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )


settings = Settings()
