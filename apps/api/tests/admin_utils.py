from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import hash_password
from app.main import app
from app.models import Role, User
from tests.db_utils import run_in_session

PASSWORD = "correct horse battery staple"


def make_admin(
    url: str, email: str = "admin@example.com", role: str = "super_admin", active: bool = True
) -> int:
    async def create(db: AsyncSession) -> int:
        role_id = (await db.execute(select(Role.id).where(Role.slug == role))).scalar_one()
        user = User(
            email=email,
            name="Test Admin",
            role_id=role_id,
            password_hash=hash_password(PASSWORD),
            is_active=active,
        )
        db.add(user)
        await db.commit()
        return user.id

    return run_in_session(url, create)


def logged_in_client(
    url: str, email: str = "admin@example.com", role: str = "super_admin"
) -> TestClient:
    """A client with a session cookie and the CSRF header already set."""
    make_admin(url, email=email, role=role)
    client = TestClient(app)
    response = client.post("/api/auth/login", json={"email": email, "password": PASSWORD})
    assert response.status_code == 200, response.text
    client.headers["x-csrf-token"] = client.cookies["gp_admin_csrf"]
    return client
