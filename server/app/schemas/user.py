from pydantic import BaseModel, EmailStr, Field, ConfigDict
from datetime import datetime

# Data required for user registration
class UserRegister(BaseModel):
    user_fname: str = Field(min_length=2, max_length=100)
    user_lname: str = Field(min_length=2, max_length=100)
    user_email: EmailStr
    user_password: str = Field(min_length=8, max_length=128)


# Data required for user login
class UserLogin(BaseModel):
    user_email: EmailStr
    user_password: str


# Data returned to the frontend
class UserResponse(BaseModel):
    user_id: int
    user_fname: str
    user_lname: str
    user_email: EmailStr
    user_isActive: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
