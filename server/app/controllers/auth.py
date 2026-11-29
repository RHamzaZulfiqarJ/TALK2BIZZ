
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, Response, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models.user import User
from app.models.user_session import UserSession
from app.schemas.user import UserRegister, UserLogin
from app.core.security import (
    hash_password,
    verify_password,
    generate_session_token,
    hash_session_token,
)


def register_user_controller(user_data: UserRegister, db: Session):
    email = str(user_data.user_email).lower()

    existing_user = db.query(User).filter(
        User.user_email == email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email is already registered."
        )

    new_user = User(
        user_fname=user_data.user_fname,
        user_lname=user_data.user_lname,
        user_email=email,
        user_password=hash_password(user_data.user_password),
        user_isActive=True,
        user_isDeleted=False,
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
):
    email = str(user_data.user_email).lower()

    user = db.query(User).filter(
        User.user_email == email,
        User.user_isDeleted == False
    ).first()

    if not user or not verify_password(
        user_data.user_password, user.user_password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password."
        )

    if not user.user_isActive:
        raise HTTPException(
            status_code=403,
            detail="Your account is inactive."
        )

    token = generate_session_token()
    expires_at = datetime.now(timezone.utc) + timedelta(hours=24)

    session = db.query(UserSession).filter(
        UserSession.user_id == user.user_id
    ).first()

    if session:
        session.session_token_hash = hash_session_token(token)
        session.expires_at = expires_at
        session.is_revoked = False
    else:
        session = UserSession(
            user_id=user.user_id,
            session_token_hash=hash_session_token(token),
            expires_at=expires_at,
            is_revoked=False,
        )
        db.add(session)

    db.commit()

    response.set_cookie(
        key="session_token",
        value=token,
        httponly=True,
        secure=False,
        samesite="lax",
        max_age=86400,
    )

    return {
        "message": "Login successful.",
        "user": user,
    }

def get_current_user_controller(session_token: str | None, db: Session):
    if not session_token:
        raise HTTPException(status_code=401, detail="Not logged in.")

    token_hash = hash_session_token(session_token)

    session = db.query(UserSession).filter(
        UserSession.session_token_hash == token_hash,
        UserSession.is_revoked == False,
    ).first()

    if not session:
        raise HTTPException(status_code=401, detail="Invalid session.")

    if session.expires_at <= datetime.now(timezone.utc):
        session.is_revoked = True
        db.commit()
        raise HTTPException(status_code=401, detail="Session expired.")

    user = db.query(User).filter(
        User.user_id == session.user_id,
        User.user_isDeleted == False,
        User.user_isActive == True,
    ).first()

    if not user:
        raise HTTPException(
            status_code=401,
            detail="User account is unavailable."
        )

    return user

def logout_user_controller(session_token: str | None, db: Session):
    if not session_token:
        raise HTTPException(status_code=401, detail="Not logged in.")

    token_hash = hash_session_token(session_token)

    session = db.query(UserSession).filter(
        UserSession.session_token_hash == token_hash,
        UserSession.is_revoked == False
    ).first()

    if session:
        session.is_revoked = True
        db.commit()