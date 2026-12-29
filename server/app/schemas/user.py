import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, model_validator

# API field names match the database column names (docs/conventions.md).

# Must match app.models.values.USER_ROLES (checked in tests/test_users.py).
UserRole = Literal["admin", "operator"]


# Data required for user registration
class UserRegister(BaseModel):
    first_name: str = Field(min_length=2, max_length=100)
    last_name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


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
