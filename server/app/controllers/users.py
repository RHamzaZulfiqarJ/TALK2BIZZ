"""M2 Users: user management for admins (docs/modules.md)."""

from sqlalchemy.orm import Query, Session

from app.models.user import User


def list_users_query(db: Session, role: str | None = None, is_active: bool | None = None) -> Query:
    """Users that have not been removed, oldest first; optional role and active filters."""
    query = db.query(User).filter(User.deleted_at.is_(None))
    if role is not None:
        query = query.filter(User.role == role)
    if is_active is not None:
        query = query.filter(User.is_active.is_(is_active))
    # Stable order so pages never overlap.
    return query.order_by(User.created_at, User.id)
