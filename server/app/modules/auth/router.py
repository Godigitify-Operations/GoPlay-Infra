from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.db import get_db
from app.core.security import verify_internal_token
from app.modules.auth.schemas import AuthUserResponse, LoginRequest
from app.modules.auth.service import AuthService

router = APIRouter(
    prefix="/auth",
    tags=["auth"],
    dependencies=[Depends(verify_internal_token)],
)


@router.post("/login", response_model=AuthUserResponse)
async def login(
    payload: LoginRequest,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> AuthUserResponse:
    service = AuthService(db)
    return await service.authenticate(email=payload.email, password=payload.password)
