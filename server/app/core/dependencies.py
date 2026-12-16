from datetime import datetime, timezone

from fastapi import Depends, HTTPException, Request
from sqlalchemy.orm import Session

from app.config import settings
from app.core.security import as_utc, hash_session_token
from app.database import get_db
from app.models.user import User
from app.models.user_session import UserSession


def get_session_token(request: Request) -> str | None:
    """Read the session cookie, whatever name it is configured with."""
    return request.cookies.get(settings.session_cookie_name)


def get_current_user(
    session_token: str | None = Depends(get_session_token),
    db: Session = Depends(get_db)
) -> User:
    if not session_token:
        raise HTTPException(status_code=401, detail="Not logged in.")

    session = db.query(UserSession).filter(
        UserSession.token_hash == hash_session_token(session_token),
        UserSession.revoked_at.is_(None)
    ).first()

    if not session:
        raise HTTPException(status_code=401, detail="Invalid session.")

    now = datetime.now(timezone.utc)

    if as_utc(session.expires_at) <= now:
        session.revoked_at = now
        db.commit()
        raise HTTPException(status_code=401, detail="Session expired.")

    user = db.query(User).filter(
        User.id == session.user_id,
        User.deleted_at.is_(None),
        User.is_active.is_(True)
    ).first()

    if not user:
        raise HTTPException(status_code=401, detail="User account unavailable.")

    return user


def require_role(*roles: str):
    """Dependency that allows only signed-in users with one of `roles`.

        @router.post("", dependencies=[Depends(require_admin)])
        def create_thing(...): ...

    or, when the route needs the user: `user: User = Depends(require_admin)`.
    """
    def dependency(user: User = Depends(get_current_user)) -> User:
        if user.role not in roles:
            raise HTTPException(status_code=403, detail="You do not have permission to do this.")
        return user

    return dependency


require_admin = require_role("admin")
