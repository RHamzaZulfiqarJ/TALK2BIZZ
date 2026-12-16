from sqlalchemy import Column, DateTime, ForeignKey, String, Uuid, func

from app.database import Base
from app.models.mixins import uuid_pk


class UserSession(Base):
    """One active login per user; logging in again replaces the token."""

    __tablename__ = "user_sessions"

    id = uuid_pk()

    user_id = Column(
        Uuid,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
    )

    # SHA-256 hex of the cookie token; the token itself is never stored.
    token_hash = Column(String(64), nullable=False, unique=True)

    created_at = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    expires_at = Column(DateTime(timezone=True), nullable=False)

    revoked_at = Column(DateTime(timezone=True), nullable=True)
