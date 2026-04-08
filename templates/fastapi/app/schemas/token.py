# app/schemas/token.py — Schemas para los tokens JWT

from pydantic import BaseModel


class Token(BaseModel):
    """Respuesta de login/register con los tokens JWT."""
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class LoginRequest(BaseModel):
    email: str
    password: str


class RefreshRequest(BaseModel):
    refresh_token: str
