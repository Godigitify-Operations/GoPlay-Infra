"""Admin login, logout and current user (cookie gp_admin)."""

from datetime import UTC, datetime, timedelta

from fastapi import APIRouter, HTTPException, Request, Response, status
from sqlalchemy import select

from app.core.deps import Admin, DbSession
from app.core.request_meta import client_ip
from app.core.security import hash_password, password_needs_rehash, verify_password
from app.schemas.auth import AdminMe, LoginIn, RoleOut
from app.services import audit, rate_limit
from app.services.admin_sessions import (
    ADMIN_COOKIE,
    clear_cookies,
    end_session,
    set_cookies,
    start_session,
)
from prisma.models import Role, User

router = APIRouter(prefix="/auth", tags=["admin auth"])

LOGIN_WINDOW = timedelta(minutes=15)
LOGIN_LIMIT_PER_IP = 20
LOGIN_LIMIT_PER_EMAIL = 8
WRONG_LOGIN = "Email or password is incorrect"


def _me(user: User, role: Role) -> AdminMe:
    return AdminMe(
        id=user.id,
        name=user.name,
        email=user.email,
        role=RoleOut(slug=role.slug, name=role.name),
        permissions=list(role.permissions),
    )


@router.post(
    "/login",
    response_model=AdminMe,
    operation_id="adminLogin",
    responses={401: {}, 429: {}},
)
async def login(body: LoginIn, request: Request, response: Response, db: DbSession) -> AdminMe:
    email = body.email.lower()
    ip = client_ip(request)
    ip_ok = await rate_limit.hit(
        db, f"admin-login:ip:{ip}", limit=LOGIN_LIMIT_PER_IP, window=LOGIN_WINDOW
    )
    email_ok = await rate_limit.hit(
        db, f"admin-login:email:{email}", limit=LOGIN_LIMIT_PER_EMAIL, window=LOGIN_WINDOW
    )
    await db.commit()  # attempts count even when the login fails
    if not (ip_ok and email_ok):
        raise HTTPException(
            status.HTTP_429_TOO_MANY_REQUESTS,
            "Too many login attempts. Try again in 15 minutes.",
        )

    row = (
        await db.execute(
            select(User, Role).join(Role, Role.id == User.role_id).where(User.email == email)
        )
    ).first()
    user, role = (row[0], row[1]) if row else (None, None)
    password_ok = verify_password(user.password_hash if user else None, body.password)

    if user is None or role is None or not password_ok or not user.is_active:
        if user is not None:
            audit.record(
                db, user_id=user.id, action="login_failed", entity="user", entity_id=user.id, ip=ip
            )
            await db.commit()
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, WRONG_LOGIN)

    if password_needs_rehash(user.password_hash):
        user.password_hash = hash_password(body.password)
    user.last_login_at = datetime.now(UTC)
    token = await start_session(db, user, request)
    audit.record(db, user_id=user.id, action="login", entity="user", entity_id=user.id, ip=ip)
    await db.commit()

    set_cookies(response, token)
    return _me(user, role)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT, operation_id="adminLogout")
async def logout(_admin: Admin, request: Request, response: Response, db: DbSession) -> None:
    """Needs a valid session and CSRF token, so another site can't log you out."""
    await end_session(db, request.cookies.get(ADMIN_COOKIE))
    await db.commit()
    clear_cookies(response)


@router.get("/me", response_model=AdminMe, operation_id="adminMe", responses={401: {}})
async def me(admin: Admin) -> AdminMe:
    return AdminMe(
        id=admin.id,
        name=admin.name,
        email=admin.email,
        role=RoleOut(slug=admin.role_slug, name=admin.role_name),
        permissions=sorted(admin.permissions),
    )
