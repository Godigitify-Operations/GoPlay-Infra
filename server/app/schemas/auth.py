from pydantic import BaseModel, EmailStr, Field


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=200)


class RoleOut(BaseModel):
    slug: str
    name: str


class AdminMe(BaseModel):
    id: int
    name: str
    email: str
    role: RoleOut
    permissions: list[str]
