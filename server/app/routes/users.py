from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.controllers.users import list_users_query
from app.core.dependencies import require_admin
from app.core.pagination import Page, PageParams, paginate
from app.database import get_db
from app.schemas.user import UserResponse, UserRole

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
