# app/models/database.py — Configuración de SQLAlchemy
# Engine, SessionLocal y Base para los modelos ORM

from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.core.config import settings

# ── Engine de conexión a PostgreSQL ───────────────────────────────────────────
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,  # Verifica la conexión antes de usarla
)

# ── Fábrica de sesiones ───────────────────────────────────────────────────────
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# ── Base para todos los modelos ORM ──────────────────────────────────────────
Base = declarative_base()
