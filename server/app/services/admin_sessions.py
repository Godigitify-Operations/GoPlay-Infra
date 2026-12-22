"""Admin login sessions (cookie gp_admin) and the readable CSRF cookie."""

from datetime import UTC, datetime, timedelta

from fastapi import Request, Response
from sqlalchemy import delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.request_meta import client_ip, user_agent
from app.core.security import csrf_token_for, hash_token, new_session_token
from prisma.models import AdminSession, User

ADMIN_COOKIE = "gp_admin"
ADMIN_CSRF_COOKIE = "gp_admin_csrf"
CSRF_HEADER = "x-csrf-token"


async def start_session(db: AsyncSession, user: User, request: Request) -> str:
    """Create a session row and return the raw token (only ever sent in the cookie)."""
    token = new_session_token()
    hours = get_settings().admin_session_hours
    db.add(
        AdminSession(
            token_hash=hash_token(token),
            user_id=user.id,
            expires_at=datetime.now(UTC) + timedelta(hours=hours),
            ip=client_ip(request),
            user_agent=user_agent(request),
        )
    )
    return token


async def end_session(db: AsyncSession, token: str | None) -> None:
    if token:
        await db.execute(delete(AdminSession).where(AdminSession.token_hash == hash_token(token)))


def set_cookies(response: Response, token: str) -> None:
    settings = get_settings()
    max_age = settings.admin_session_hours * 3600
    secure = settings.secure_cookies
    response.set_cookie(
        ADMIN_COOKIE,
        token,
        max_age=max_age,
        path="/",
        samesite="lax",
        secure=secure,
        httponly=True,
    )
    # Readable by the admin app, which echoes it in the X-CSRF-Token header.
    response.set_cookie(
        ADMIN_CSRF_COOKIE,
        csrf_token_for(hash_token(token)),
        max_age=max_age,
        path="/",
        samesite="lax",
        secure=secure,
        httponly=False,
    )


def clear_cookies(response: Response) -> None:
    settings = get_settings()
    for name in (ADMIN_COOKIE, ADMIN_CSRF_COOKIE):
        response.delete_cookie(
            name,
            path="/",
            samesite="lax",
            secure=settings.secure_cookies,
            httponly=name == ADMIN_COOKIE,
        )
