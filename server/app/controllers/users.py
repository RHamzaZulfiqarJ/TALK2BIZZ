from sqlalchemy.orm import Session

from uuid import UUID
from app.core.pagination import PageParams, paginate
from app.models.user import User
from datetime import datetime, timezone

from fastapi import HTTPException

from app.models.user_session import UserSession
from app.schemas.user import UserUpdate

def list_users_controller(
    db: Session,
    params: PageParams,
    role: str | None = None,
    is_active: bool | None = None,
):
    # Start with users that have not been soft-deleted.
    query = db.query(User).filter(
        User.deleted_at.is_(None)
    )

    # Apply role filter if provided.
    if role is not None:
        query = query.filter(User.role == role)

    # Apply active status filter if provided.
    if is_active is not None:
        query = query.filter(User.is_active == is_active)

    # Keep ordering stable for pagination.
    query = query.order_by(
        User.created_at.desc(),
        User.id.asc()
    )

    return paginate(query, params)

def update_user_controller(
    db: Session,
    user_id,
    user_data: UserUpdate,
    current_user: User,
) -> User:

    # Find the user, excluding soft-deleted accounts.
    user = db.query(User).filter(
        User.id == user_id,
        User.deleted_at.is_(None)
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found."
        )

    fields = user_data.model_fields_set

    # Prevent admins from changing their own role or active status.
    if user.id == current_user.id:
        if (
            ("role" in fields and user_data.role != user.role)
            or (
                "is_active" in fields
                and user_data.is_active != user.is_active
            )
        ):
            raise HTTPException(
                status_code=409,
                detail="You cannot change your own role or active status."
            )

    # Determine the user's status after the update.
    new_role = user_data.role if "role" in fields else user.role
    new_is_active = (
        user_data.is_active
        if "is_active" in fields
        else user.is_active
    )

    # Lock active admin rows before checking the last-admin rule.
    active_admins = db.query(User).filter(
        User.role == "admin",
        User.is_active.is_(True),
        User.deleted_at.is_(None)
    ).order_by(User.id).with_for_update().all()

    other_active_admins = [
        admin for admin in active_admins
        if admin.id != user.id
    ]

    # Never allow the system to have zero active admins.
    if not (new_role == "admin" and new_is_active) and not other_active_admins:
        raise HTTPException(
            status_code=409,
            detail="The system must have at least one active admin."
        )

    # Apply the requested changes.
    user.role = new_role
    user.is_active = new_is_active

    # Revoke the user's session when their account is deactivated.
    if "is_active" in fields and new_is_active is False:
        session = db.query(UserSession).filter(
            UserSession.user_id == user.id,
            UserSession.revoked_at.is_(None)
        ).first()

        if session:
            session.revoked_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(user)

    return user

def delete_user_controller(
    db: Session,
    user_id: UUID,
    current_user: User,
) -> None:

    # Find the user, excluding already deleted accounts.
    user = db.query(User).filter(
        User.id == user_id,
        User.deleted_at.is_(None)
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found."
        )

    # Prevent admins from deleting their own accounts.
    if user.id == current_user.id:
        raise HTTPException(
            status_code=409,
            detail="You cannot delete your own account."
        )

    # Lock active admins before checking the last-admin rule.
    active_admins = db.query(User).filter(
        User.role == "admin",
        User.is_active.is_(True),
        User.deleted_at.is_(None)
    ).order_by(User.id).with_for_update().all()

    other_active_admins = [
        admin for admin in active_admins
        if admin.id != user.id
    ]

    # Prevent deletion of the last active admin.
    if (
        user.role == "admin"
        and user.is_active
        and not other_active_admins
    ):
        raise HTTPException(
            status_code=409,
            detail="The system must have at least one active admin."
        )

    now = datetime.now(timezone.utc)

    # Soft-delete the user.
    user.deleted_at = now

    # Revoke the user's active session.
    session = db.query(UserSession).filter(
        UserSession.user_id == user.id,
        UserSession.revoked_at.is_(None)
    ).first()

    if session:
        session.revoked_at = now

    db.commit()