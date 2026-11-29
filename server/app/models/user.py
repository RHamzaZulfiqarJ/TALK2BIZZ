
from sqlalchemy import (
    Column,
    Integer,
    String,
    Boolean,
    DateTime,
    func,
)
from app.database import Base


class User(Base):
    __tablename__ = "users"

    user_id = Column(
        Integer,
        primary_key=True,
        index=True,
        autoincrement=True
    )

    user_fname = Column(String(100), nullable=False)

    user_lname = Column(String(100), nullable=False)

    user_email = Column(
        String(255),
        unique=True,
        index=True,
        nullable=False
    )

    user_password = Column(String(255), nullable=False)

    user_isActive = Column(
        Boolean,
        nullable=False,
        default=True,
        server_default="true"
    )

    user_isDeleted = Column(
        Boolean,
        nullable=False,
        default=False,
        server_default="false"
    )

    created_at = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now()
    )
