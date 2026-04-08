# app/services/auth_service.py — Lógica de autenticación
# Registro, login, logout y renovación de tokens

from datetime import timezone, datetime
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.user import User
from app.schemas.user import UserCreate
from app.schemas.token import Token
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    decode_token,
)
from jose import JWTError


def register_user(db: Session, data: UserCreate) -> Token:
    """Registra un nuevo usuario y devuelve los tokens JWT."""
    # Verificar unicidad del email
    if db.query(User).filter(User.email == data.email).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="El email ya está registrado.",
        )

    user = User(
        email=data.email,
        name=data.name,
        password_hash=hash_password(data.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    return _build_tokens(db, user)


def login_user(db: Session, email: str, password: str) -> Token:
    """Valida credenciales y devuelve los tokens JWT."""
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales incorrectas.",
        )
    return _build_tokens(db, user)


def logout_user(db: Session, user: User) -> None:
    """Invalida el refresh token del usuario."""
    user.refresh_token = None
    db.commit()


def refresh_tokens(db: Session, refresh_token: str) -> Token:
    """Valida el refresh token y emite nuevos tokens."""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Refresh token inválido o expirado.",
    )
    try:
        payload = decode_token(refresh_token)
        if payload.get("type") != "refresh":
            raise credentials_exception
        user_id: str = payload.get("sub")
    except JWTError:
        raise credentials_exception

    user = db.query(User).filter(User.id == user_id).first()
    if not user or not user.refresh_token:
        raise credentials_exception

    # Verificar que el token coincide con el hash almacenado
    if not verify_password(refresh_token, user.refresh_token):
        raise credentials_exception

    return _build_tokens(db, user)


# ── Helper privado ────────────────────────────────────────────────────────────
def _build_tokens(db: Session, user: User) -> Token:
    payload = {"sub": user.id, "email": user.email, "role": user.role.value}
    access  = create_access_token(payload)
    refresh = create_refresh_token(payload)

    # Guardar hash del refresh token
    user.refresh_token = hash_password(refresh)
    db.commit()

    return Token(access_token=access, refresh_token=refresh)
