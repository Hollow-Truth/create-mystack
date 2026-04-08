# app/schemas/user.py — Schemas Pydantic para serialización/validación de usuarios

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr
from app.models.user import UserRole


# ── Crear usuario ─────────────────────────────────────────────────────────────
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: Optional[str] = None


# ── Respuesta pública (sin contraseña) ────────────────────────────────────────
class UserResponse(BaseModel):
    id: str
    email: str
    name: Optional[str]
    role: UserRole
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Actualización parcial ─────────────────────────────────────────────────────
class UserUpdate(BaseModel):
    name: Optional[str] = None
    role: Optional[UserRole] = None
