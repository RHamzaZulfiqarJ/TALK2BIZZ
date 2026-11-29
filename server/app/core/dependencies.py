from datetime import datetime, timezone

from fastapi import Cookie, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.user_session import UserSession
from app.core.security import hash_session_token


def get_current_user(
    session_token: str | None = Cookie(default=None),
    db: Session = Depends(get_db)
):
    if not session_token:
        raise HTTPException(status_code=401, detail="Not logged in.")

    token_hash = hash_session_token(session_token)

    session = db.query(UserSession).filter(
        UserSession.session_token_hash == token_hash,
        UserSession.is_revoked == False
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
        User.user_isActive == True
    ).first()

    if not user:
        raise HTTPException(status_code=401, detail="User account unavailable.")

    return user