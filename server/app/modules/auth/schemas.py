from pydantic import BaseModel, Field

from app.modules.auth.models import UserRole


class LoginRequest(BaseModel):
    email: str = Field(min_length=3, max_length=255)
    password: str = Field(min_length=1, max_length=255)


class AuthUserResponse(BaseModel):
    id: str
    email: str
    name: str
    role: UserRole
