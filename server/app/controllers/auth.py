from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, Response
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.config import settings
from app.core.security import (
    clear_session_cookie,
    generate_session_token,
    hash_password,
    hash_session_token,
    set_session_cookie,
    verify_password,
)
from app.models.user import User
from app.models.user_session import UserSession
from app.schemas.user import LoginResponse, UserLogin, UserRegister, UserResponse


def register_user_controller(user_data: UserRegister, db: Session) -> User:
    email = str(user_data.email).lower()

    existing_user = db.query(User).filter(User.email == email).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email is already registered."
        )

    new_user = User(
        first_name=user_data.first_name.strip(),
        last_name=user_data.last_name.strip(),
        email=email,
        password_hash=hash_password(user_data.password),
    )

    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Email is already registered."
        )

    return new_user


def login_user_controller(
    user_data: UserLogin,
    db: Session,
    response: Response
) -> LoginResponse:
    email = str(user_data.email).lower()

    user = db.query(User).filter(
        User.email == email,
        User.deleted_at.is_(None)
    ).first()

    if not user or not verify_password(user_data.password, user.password_hash):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password."
        )

    if not user.is_active:
        raise HTTPException(
            status_code=403,
            detail="Your account is inactive."
        )

    token = generate_session_token()
    expires_at = datetime.now(timezone.utc) + timedelta(hours=settings.session_hours)

    # One active session per user: logging in again replaces the previous token.
    session = db.query(UserSession).filter(
        UserSession.user_id == user.id
    ).first()

    if session:
        session.token_hash = hash_session_token(token)
        session.expires_at = expires_at
        session.revoked_at = None
    else:
        db.add(UserSession(
            user_id=user.id,
            token_hash=hash_session_token(token),
            expires_at=expires_at,
        ))

    db.commit()

    set_session_cookie(response, token)

    return LoginResponse(
        message="Login successful.",
        user=UserResponse.model_validate(user),
    )


def logout_user_controller(
    session_token: str | None,
    db: Session,
    response: Response
) -> None:
    """Revoke the session if there is one, and always clear the cookie."""
    if session_token:
        session = db.query(UserSession).filter(
            UserSession.token_hash == hash_session_token(session_token),
            UserSession.revoked_at.is_(None)
        ).first()

        if session:
            session.revoked_at = datetime.now(timezone.utc)
            db.commit()

    clear_session_cookie(response)
