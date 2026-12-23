import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field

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


class LoginResponse(BaseModel):
    message: str
    user: UserResponse


class MessageResponse(BaseModel):
    message: str
