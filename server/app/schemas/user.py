import uuid
from datetime import datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, StringConstraints, model_validator

# API field names match the database column names (docs/conventions.md).

# Must match app.models.values.USER_ROLES (checked in tests/test_users.py).
UserRole = Literal["admin", "operator"]


PersonName = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=100)]


# Data an admin sends to add a user. The role is not accepted: new accounts are operators (D-020).
class UserCreate(BaseModel):
    first_name: PersonName
    last_name: PersonName
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)

    model_config = ConfigDict(extra="forbid")


# Data required for user login
class UserLogin(BaseModel):
    email: EmailStr
    password: str


# Data returned to the frontend (never includes the password hash)
class UserResponse(BaseModel):
    id: uuid.UUID
    first_name: str
    last_name: str
    email: EmailStr
    role: UserRole
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Admin changes to another user (M2.2). Names and email are not editable here.
class UserUpdate(BaseModel):
    role: UserRole | None = None
    is_active: bool | None = None

    model_config = ConfigDict(extra="forbid")

    @model_validator(mode="after")
    def at_least_one_field(self):
        if self.role is None and self.is_active is None:
            raise ValueError("Send role, is_active, or both.")
        if any(getattr(self, field) is None for field in self.model_fields_set):
            raise ValueError("role and is_active cannot be null.")
        return self


class LoginResponse(BaseModel):
    message: str
    user: UserResponse


class MessageResponse(BaseModel):
    message: str
