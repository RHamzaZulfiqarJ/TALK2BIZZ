
from fastapi import APIRouter, Depends, Response, Cookie
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.models.user import User
from app.database import get_db
from app.schemas.user import UserRegister, UserLogin, UserResponse
from app.controllers.auth import (
    register_user_controller,
    login_user_controller,
    get_current_user_controller,
    logout_user_controller
)

router = APIRouter()


@router.post("/register", response_model=UserResponse, status_code=201)
def register_user(
    user_data: UserRegister,
    db: Session = Depends(get_db)
):
    return register_user_controller(user_data, db)

@router.post("/login")
def login_user(
    user_data: UserLogin,
    response: Response,
    db: Session = Depends(get_db)
):
    return login_user_controller(user_data, db, response)

@router.get("/me", response_model=UserResponse)
def get_current_user_route(
    current_user: User = Depends(get_current_user)
):
    return current_user

@router.post("/logout")
def logout_user(
    response: Response,
    session_token: str | None = Cookie(default=None),
    db: Session = Depends(get_db)
):
    logout_user_controller(session_token, db)

    response.delete_cookie(
        key="session_token",
        httponly=True,
        secure=False,
        samesite="lax"
    )

    return {"message": "Logout successful."}

