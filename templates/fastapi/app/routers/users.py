# app/routers/users.py — Endpoints de gestión de usuarios con control de roles

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.core.dependencies import get_db, get_current_user, require_role
from app.models.user import User, UserRole
from app.schemas.user import UserResponse, UserUpdate

router = APIRouter()


@router.get(
    "/",
    response_model=List[UserResponse],
    summary="Listar todos los usuarios (solo ADMIN)",
)
def list_users(
    db: Session = Depends(get_db),
    _: User = Depends(require_role(UserRole.ADMIN)),
):
    """Solo los administradores pueden ver todos los usuarios."""
    return db.query(User).all()


@router.get(
    "/me",
    response_model=UserResponse,
    summary="Obtener perfil del usuario autenticado",
)
def get_me(current_user: User = Depends(get_current_user)):
    """Devuelve el perfil del usuario que realiza la solicitud."""
    return current_user


@router.get(
    "/{user_id}",
    response_model=UserResponse,
    summary="Obtener usuario por ID (solo ADMIN)",
)
def get_user(
    user_id: str,
    db: Session = Depends(get_db),
    _: User = Depends(require_role(UserRole.ADMIN)),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado.")
    return user


@router.patch(
    "/{user_id}",
    response_model=UserResponse,
    summary="Actualizar usuario (solo ADMIN)",
)
def update_user(
    user_id: str,
    data: UserUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_role(UserRole.ADMIN)),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado.")

    if data.name is not None:
        user.name = data.name
    if data.role is not None:
        user.role = data.role

    db.commit()
    db.refresh(user)
    return user


@router.delete(
    "/{user_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Eliminar usuario (solo ADMIN)",
)
def delete_user(
    user_id: str,
    db: Session = Depends(get_db),
    _: User = Depends(require_role(UserRole.ADMIN)),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado.")
    db.delete(user)
    db.commit()
