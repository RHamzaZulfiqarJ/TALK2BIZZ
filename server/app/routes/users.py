import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.controllers.users import create_user, list_users_query, remove_user, update_user
from app.core.dependencies import require_admin
from app.core.pagination import Page, PageParams, paginate
from app.database import get_db
from app.models.user import User
from app.schemas.user import UserCreate, UserResponse, UserRole, UserUpdate

# Every user-management endpoint is admin only.
router = APIRouter(dependencies=[Depends(require_admin)])


@router.get("", response_model=Page[UserResponse])
def list_users(
    params: PageParams = Depends(),
    role: UserRole | None = Query(None, description="Only users with this role"),
    is_active: bool | None = Query(None, description="Only active (true) or deactivated (false) users"),
    db: Session = Depends(get_db),
):
    """List users (M2.1). Removed (soft-deleted) users are never included."""
    return paginate(list_users_query(db, role, is_active), params)


@router.post(
    "",
    status_code=201,
    response_model=UserResponse,
    responses={409: {"description": "The email already has an account"}},
)
def add_user(data: UserCreate, db: Session = Depends(get_db)):
    """Add a user as an operator (M2.7). This is the only way to create an account."""
    return create_user(db, data)


@router.patch(
    "/{user_id}",
    response_model=UserResponse,
    responses={
        403: {"description": "Changing your own role or active state"},
        404: {"description": "No such user, or the user was removed"},
        409: {"description": "The change would leave no active admin"},
    },
)
def change_user(
    user_id: uuid.UUID,
    changes: UserUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Change a user's role and/or active state (M2.2). Deactivating signs the user out."""
    return update_user(db, admin, user_id, changes)


@router.delete(
    "/{user_id}",
    status_code=204,
    responses={
        403: {"description": "Removing your own account"},
        404: {"description": "No such user, or the user was already removed"},
        409: {"description": "The removal would leave no active admin"},
    },
)
def delete_user(
    user_id: uuid.UUID,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> None:
    """Remove a user (M2.3). Soft delete: signs them out, hides them, keeps their email taken."""
    remove_user(db, admin, user_id)
