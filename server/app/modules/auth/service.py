from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError, VerifyMismatchError
from fastapi import status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import AppError, ErrorCode
from app.modules.auth.repository import AuthRepository
from app.modules.auth.schemas import AuthUserResponse

_password_hasher = PasswordHasher()


def hash_password(password: str) -> str:
    return _password_hasher.hash(password)


def verify_password(password_hash: str, password: str) -> bool:
    try:
        return _password_hasher.verify(password_hash, password)
    except (VerifyMismatchError, VerificationError, InvalidHashError):
        return False


class AuthService:
    def __init__(self, session: AsyncSession) -> None:
        self._repo = AuthRepository(session)

    async def authenticate(self, email: str, password: str) -> AuthUserResponse:
        user = await self._repo.get_by_email(email)
        if user is None or not verify_password(user.password_hash, password):
            raise AppError(
                code=ErrorCode.UNAUTHORIZED,
                status_code=status.HTTP_401_UNAUTHORIZED,
                message="Invalid email or password.",
            )

        if user.is_blocked:
            raise AppError(
                code=ErrorCode.FORBIDDEN,
                status_code=status.HTTP_403_FORBIDDEN,
                message="This account is blocked.",
            )

        return AuthUserResponse(
            id=str(user.id),
            email=user.email,
            name=user.name,
            role=user.role,
        )
