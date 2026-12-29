from sqlalchemy import Boolean, Column, DateTime, String

from app.database import Base
from app.models.mixins import TimestampMixin, uuid_pk
from app.models.values import USER_ROLES, one_of


class User(TimestampMixin, Base):
    __tablename__ = "users"
    __table_args__ = (one_of("role", USER_ROLES),)

    id = uuid_pk()

    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)

    # Always stored lowercase.
    email = Column(String(255), nullable=False, unique=True)

    password_hash = Column(String(255), nullable=False)

    # Every account is an admin until M2.7 restricts registration (docs/decisions.md D-020).
    role = Column(String(20), nullable=False, default="admin", server_default="admin")

    is_active = Column(Boolean, nullable=False, default=True, server_default="true")

    # Soft delete: set instead of deleting the row.
    deleted_at = Column(DateTime(timezone=True), nullable=True)
