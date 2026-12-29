from typing import Literal

from app.models.user import User
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.controllers.users import list_users_controller
from app.core.dependencies import require_admin
from app.core.pagination import Page, PageParams
from app.database import get_db
from app.schemas.user import UserResponse
from uuid import UUID

from app.controllers.users import update_user_controller
from app.schemas.user import UserUpdate
from app.schemas.user import MessageResponse
from app.controllers.users import (
    delete_user_controller,
    list_users_controller,
    update_user_controller,
)
router = APIRouter()


@router.get(
    "",
    response_model=Page[UserResponse],
    dependencies=[Depends(require_admin)]
)
def list_users(
    params: PageParams = Depends(),
    role: Literal["admin", "operator"] | None = None,
    is_active: bool | None = None,
    db: Session = Depends(get_db),
):
    return list_users_controller(
        db=db,
        params=params,
        role=role,
        is_active=is_active,
    )

@router.patch(
    "/{user_id}",
    response_model=UserResponse,
)
def update_user(
    user_id: UUID,
    user_data: UserUpdate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return update_user_controller(
        db=db,
        user_id=user_id,
        user_data=user_data,
        current_user=current_user,
    )

@router.delete(
    "/{user_id}",
    response_model=MessageResponse,
)
def delete_user(
    user_id: UUID,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    delete_user_controller(
        db=db,
        user_id=user_id,
        current_user=current_user,
    )

    return {"message": "User deleted successfully."}