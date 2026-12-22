"""FastAPI dependencies: database session, current admin, permission checks."""

from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from typing import Annotated, Any
from urllib.parse import urlsplit

from fastapi import Depends, HTTPException, Request, status
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.security import csrf_matches, hash_token
from app.db.session import get_db
from app.services.admin_sessions import ADMIN_COOKIE, CSRF_HEADER
from prisma.models import AdminSession, Role, User

DbSession = Annotated[AsyncSession, Depends(get_db)]

SAFE_METHODS = {"GET", "HEAD", "OPTIONS"}
TOUCH_EVERY = timedelta(minutes=5)


@dataclass(frozen=True)
class CurrentAdmin:
    id: int
    name: str
    email: str
    role_slug: str
    role_name: str
    permissions: frozenset[str]
    session_id: int

    def can(self, permission: str) -> bool:
        return "*" in self.permissions or permission in self.permissions


def _unauthorized() -> HTTPException:
    return HTTPException(status.HTTP_401_UNAUTHORIZED, "Please log in")


async def same_origin(request: Request) -> None:
    """Refuse browser writes coming from another site. Requests without an
    Origin header (server-to-server, tests) still need a valid CSRF token or secret."""
    if request.method in SAFE_METHODS:
        return
    origin = request.headers.get("origin")
    if origin is None:
        return
    allowed = urlsplit(get_settings().site_url)
    got = urlsplit(origin)
    if (got.scheme, got.netloc) != (allowed.scheme, allowed.netloc):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Cross-site request refused")


async def current_admin(request: Request, db: DbSession) -> CurrentAdmin:
    token = request.cookies.get(ADMIN_COOKIE)
    if not token:
        raise _unauthorized()
    token_hash = hash_token(token)
    now = datetime.now(UTC)
    row = (
        await db.execute(
            select(AdminSession, User, Role)
            .join(User, User.id == AdminSession.user_id)
            .join(Role, Role.id == User.role_id)
            .where(
                AdminSession.token_hash == token_hash,
                AdminSession.expires_at > now,
                User.is_active.is_(True),
            )
        )
    ).first()
    if row is None:
        raise _unauthorized()
    session, user, role = row

    if request.method not in SAFE_METHODS and not csrf_matches(
        token_hash, request.headers.get(CSRF_HEADER)
    ):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Missing or invalid CSRF token")

    if now - session.last_seen_at > TOUCH_EVERY:
        await db.execute(
            update(AdminSession).where(AdminSession.id == session.id).values(last_seen_at=now)
        )
        await db.commit()

    return CurrentAdmin(
        id=user.id,
        name=user.name,
        email=user.email,
        role_slug=role.slug,
        role_name=role.name,
        permissions=frozenset(role.permissions),
        session_id=session.id,
    )


Admin = Annotated[CurrentAdmin, Depends(current_admin)]


def require(permission: str) -> Any:
    """Use as `dependencies=[require("products:write")]` on a route. Combine with an
    `admin: Admin` parameter to get the user (FastAPI resolves it once per request)."""

    async def check(admin: Admin) -> CurrentAdmin:
        if not admin.can(permission):
            raise HTTPException(status.HTTP_403_FORBIDDEN, "You don't have access to this")
        return admin

    return Depends(check)
