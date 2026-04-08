# app/routers/auth.py — Endpoints de autenticación
# POST /auth/register, /auth/login, /auth/logout, /auth/refresh

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user
from app.models.user import User
from app.schemas.user import UserCreate, UserResponse
from app.schemas.token import Token, LoginRequest, RefreshRequest
from app.services import auth_service

router = APIRouter()


@router.post(
    "/register",
    response_model=Token,
    status_code=status.HTTP_201_CREATED,
    summary="Registrar nuevo usuario",
)
def register(data: UserCreate, db: Session = Depends(get_db)):
    """Crea un nuevo usuario y devuelve access + refresh tokens."""
    return auth_service.register_user(db, data)


@router.post(
    "/login",
    response_model=Token,
    summary="Iniciar sesión",
)
def login(data: LoginRequest, db: Session = Depends(get_db)):
    """Valida email y contraseña, devuelve tokens JWT."""
    return auth_service.login_user(db, data.email, data.password)


@router.post(
    "/logout",
    status_code=status.HTTP_200_OK,
    summary="Cerrar sesión (invalida el refresh token)",
)
def logout(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Invalida el refresh token almacenado en la BD."""
    auth_service.logout_user(db, current_user)
    return {"message": "Sesión cerrada correctamente."}


@router.post(
    "/refresh",
    response_model=Token,
    summary="Renovar tokens usando refresh token",
)
def refresh(data: RefreshRequest, db: Session = Depends(get_db)):
    """Valida el refresh token y emite nuevos access + refresh tokens."""
    return auth_service.refresh_tokens(db, data.refresh_token)
