"""M2 Users: user management for admins (docs/modules.md, rule R11)."""

import uuid
from datetime import datetime, timezone

from fastapi import HTTPException
from sqlalchemy.orm import Query, Session

from app.core.security import hash_password
from app.models.user import User
from app.models.user_session import UserSession
from app.schemas.user import UserCreate, UserUpdate


def list_users_query(db: Session, role: str | None = None, is_active: bool | None = None) -> Query:
    """Users that have not been removed, oldest first; optional role and active filters."""
    query = db.query(User).filter(User.deleted_at.is_(None))
    if role is not None:
        query = query.filter(User.role == role)
    if is_active is not None:
        query = query.filter(User.is_active.is_(is_active))
    # Stable order so pages never overlap.
    return query.order_by(User.created_at, User.id)


def create_user(db: Session, data: UserCreate) -> User:
    """Add an operator account (M2.7, decision D-020). The email of a removed user stays taken (R11)."""
    email = str(data.email).lower()
    if db.query(User.id).filter(User.email == email).first():
        raise HTTPException(status_code=409, detail="This email already has an account.")

    user = User(
        first_name=data.first_name,
        last_name=data.last_name,
        email=email,
        password_hash=hash_password(data.password),
        role="operator",
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def get_live_user(db: Session, user_id: uuid.UUID) -> User:
    """A user that has not been removed, or 404."""
    user = db.query(User).filter(User.id == user_id, User.deleted_at.is_(None)).first()
    if user is None:
        raise HTTPException(status_code=404, detail="User not found.")
    return user


def ensure_another_active_admin(db: Session, user: User) -> None:
    """Rule R11: the workspace always keeps at least one active admin.

    The active admins are locked (SELECT ... FOR UPDATE on PostgreSQL), so two admins
    demoting each other at the same moment cannot both succeed.
    """
    admins = (
        db.query(User.id)
        .filter(User.role == "admin", User.is_active.is_(True), User.deleted_at.is_(None))
        .with_for_update()
        .all()
    )
    if not any(admin_id != user.id for (admin_id,) in admins):
        raise HTTPException(status_code=409, detail="At least one active admin is required.")


def revoke_sessions(db: Session, user: User) -> None:
    """End the user's session now (they are signed out on their next request)."""
    db.query(UserSession).filter(
        UserSession.user_id == user.id, UserSession.revoked_at.is_(None)
    ).update({UserSession.revoked_at: datetime.now(timezone.utc)}, synchronize_session=False)


def update_user(db: Session, actor: User, user_id: uuid.UUID, changes: UserUpdate) -> User:
    """Change another user's role and/or active state (M2.2)."""
    user = get_live_user(db, user_id)

    new_role = changes.role if changes.role is not None else user.role
    new_active = changes.is_active if changes.is_active is not None else user.is_active
    if new_role == user.role and new_active == user.is_active:
        return user  # nothing to change

    if user.id == actor.id:
        raise HTTPException(status_code=403, detail="You cannot change your own role or active state.")

    losing_admin = user.role == "admin" and user.is_active and (new_role != "admin" or not new_active)
    if losing_admin:
        ensure_another_active_admin(db, user)

    user.role = new_role
    user.is_active = new_active
    if not new_active:
        revoke_sessions(db, user)

    db.commit()
    db.refresh(user)
    return user


def remove_user(db: Session, actor: User, user_id: uuid.UUID) -> None:
    """Remove a user (M2.3): soft delete, so records they created keep their history.

    The row stays with `deleted_at` set: the user disappears from lists, cannot sign
    in, and their email stays taken (registration refuses it).
    """
    user = get_live_user(db, user_id)

    if user.id == actor.id:
        raise HTTPException(status_code=403, detail="You cannot remove your own account.")

    if user.role == "admin" and user.is_active:
        ensure_another_active_admin(db, user)

    user.deleted_at = datetime.now(timezone.utc)
    revoke_sessions(db, user)
    db.commit()
