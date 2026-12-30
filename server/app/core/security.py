from dataclasses import dataclass
from typing import Annotated

import jwt
from fastapi import Depends, Header, status

from app.core.config import get_settings
from app.core.errors import AppError, ErrorCode


@dataclass(frozen=True)
class InternalTokenClaims:
    sub: str
    role: str
    iss: str
    aud: str


def _normalize_pem(raw_key: str) -> str:
    return raw_key.replace("\\n", "\n").strip()


def verify_internal_token(
    authorization: Annotated[str | None, Header(alias="Authorization")] = None,
) -> InternalTokenClaims:
    if not authorization or not authorization.startswith("Bearer "):
        raise AppError(
            code=ErrorCode.UNAUTHORIZED,
            status_code=status.HTTP_401_UNAUTHORIZED,
        )

    settings = get_settings()
    public_key = _normalize_pem(settings.internal_jwt_public_key)
    if not public_key:
        raise AppError(
            code=ErrorCode.SERVER_MISCONFIGURED,
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            message="INTERNAL_JWT_PUBLIC_KEY is not configured.",
        )

    token = authorization.removeprefix("Bearer ").strip()
    if not token:
        raise AppError(
            code=ErrorCode.TOKEN_INVALID,
            status_code=status.HTTP_401_UNAUTHORIZED,
        )

    try:
        payload = jwt.decode(
            token,
            public_key,
            algorithms=["EdDSA"],
            issuer=settings.internal_jwt_issuer,
            audience=settings.internal_jwt_audience,
            options={"require": ["sub", "role", "exp", "iat", "iss", "aud"]},
        )
    except jwt.PyJWTError as exc:
        raise AppError(
            code=ErrorCode.TOKEN_INVALID,
            status_code=status.HTTP_401_UNAUTHORIZED,
        ) from exc

    sub = str(payload.get("sub", "")).strip()
    role = str(payload.get("role", "")).strip().lower()
    if not sub or not role:
        raise AppError(
            code=ErrorCode.TOKEN_INVALID,
            status_code=status.HTTP_401_UNAUTHORIZED,
        )

    return InternalTokenClaims(
        sub=sub,
        role=role,
        iss=str(payload["iss"]),
        aud=str(payload["aud"]),
    )


def require_admin(
    claims: Annotated[InternalTokenClaims, Depends(verify_internal_token)],
) -> InternalTokenClaims:
    if claims.role != "admin":
        raise AppError(
            code=ErrorCode.FORBIDDEN,
            status_code=status.HTTP_403_FORBIDDEN,
        )
    return claims
