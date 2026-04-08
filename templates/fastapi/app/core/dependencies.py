# app/core/dependencies.py — Dependencias reutilizables de FastAPI
# Inyección del usuario autenticado, sesión de BD y control de roles

from typing import Generator
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from jose import JWTError

from app.models.database import SessionLocal
from app.core.security import decode_token
from app.models.user import User, UserRole

# ── Esquema de seguridad HTTP Bearer ─────────────────────────────────────────
bearer_scheme = HTTPBearer()


# ── Sesión de base de datos ───────────────────────────────────────────────────
def get_db() -> Generator[Session, None, None]:
    """Provee una sesión de BD por request y la cierra al terminar."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ── Usuario autenticado ───────────────────────────────────────────────────────
def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    """Extrae y valida el JWT, devuelve el usuario autenticado."""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="No se pudo validar las credenciales.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = decode_token(credentials.credentials)
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise credentials_exception
    return user


# ── Verificación de roles ─────────────────────────────────────────────────────
def require_role(*roles: UserRole):
    """
    Factoría de dependencias para proteger endpoints por rol.
    Uso: Depends(require_role(UserRole.ADMIN))
    """
    def _check_role(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Acceso denegado. Se requiere uno de: {[r.value for r in roles]}",
            )
        return current_user
    return _check_role
