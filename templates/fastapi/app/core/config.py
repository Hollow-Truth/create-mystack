# app/core/config.py — Configuración centralizada usando pydantic-settings
# Lee las variables de entorno del archivo .env automáticamente

from pydantic_settings import BaseSettings
from pydantic import field_validator


class Settings(BaseSettings):
    # ── Base de datos ──────────────────────────────────────────────────────────
    DATABASE_URL: str = "postgresql://postgres:supersecret@localhost:5432/{{DB_NAME}}"

    # ── JWT ────────────────────────────────────────────────────────────────────
    SECRET_KEY: str = "CAMBIA_ESTO_POR_UN_SECRET_SEGURO"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # ── App ────────────────────────────────────────────────────────────────────
    PORT: int = {{BACKEND_PORT}}
    DEBUG: bool = True

    class Config:
        env_file = ".env"
        case_sensitive = True


# Instancia global de configuración — importar desde aquí
settings = Settings()
