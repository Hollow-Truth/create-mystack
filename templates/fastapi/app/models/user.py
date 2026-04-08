# app/models/user.py — Modelo ORM de Usuario con roles

import enum
import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Enum, DateTime
from app.models.database import Base


class UserRole(str, enum.Enum):
    """Roles disponibles en el sistema."""
    USER  = "user"
    ADMIN = "admin"


class User(Base):
    """Tabla de usuarios con autenticación JWT y control de roles."""
    __tablename__ = "users"

    id            = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    email         = Column(String, unique=True, index=True, nullable=False)
    name          = Column(String, nullable=True)
    password_hash = Column(String, nullable=False)  # Nunca almacenar en texto plano
    role          = Column(Enum(UserRole), default=UserRole.USER, nullable=False)
    refresh_token = Column(String, nullable=True)   # Hash del refresh token activo

    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )
