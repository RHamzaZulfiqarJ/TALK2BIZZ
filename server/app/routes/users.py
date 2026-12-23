import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.controllers.users import list_users_query, update_user
from app.core.dependencies import require_admin
from app.core.pagination import Page, PageParams, paginate
from app.database import get_db
from app.models.user import User
from app.schemas.user import UserResponse, UserRole, UserUpdate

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
