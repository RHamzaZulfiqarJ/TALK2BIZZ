from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.controllers.auth import (
    login_user_controller,
    logout_user_controller,
    register_user_controller,
)
from app.core.dependencies import get_current_user, get_session_token
from app.database import get_db
from app.models.user import User
from app.schemas.user import (
    LoginResponse,
    MessageResponse,
    UserLogin,
    UserRegister,
    UserResponse,
)

router = APIRouter()


@router.post("/register", response_model=UserResponse, status_code=201)
def register_user(
    user_data: UserRegister,
    db: Session = Depends(get_db)
):
    return register_user_controller(user_data, db)


@router.post("/login", response_model=LoginResponse)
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


@router.post("/logout", response_model=MessageResponse)
def logout_user(
    response: Response,
    session_token: str | None = Depends(get_session_token),
    db: Session = Depends(get_db)
):
    logout_user_controller(session_token, db, response)
    return {"message": "Logout successful."}
