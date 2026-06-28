"""Core configuration settings."""
from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql+asyncpg://postgres:password@localhost/fifa2026"
    REDIS_URL: str = "redis://localhost:6379"
    SECRET_KEY: str = "fifa2026-secret-key"
    CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:3001"]
    API_HOST: str = "0.0.0.0"
    API_PORT: int = 8000

    class Config:
        env_file = ".env"


settings = Settings()
