from datetime import UTC, datetime, timedelta
from typing import Any
from uuid import uuid4

import jwt
import pytest
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from fastapi.testclient import TestClient

from app.core.config import get_settings
from app.core.db import get_db
from app.main import create_app
from app.modules.auth.models import User, UserRole
from app.modules.auth.service import AuthService, hash_password


@pytest.fixture()
def ed25519_keys() -> tuple[str, str]:
    private_key = Ed25519PrivateKey.generate()
    private_pem = private_key.private_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PrivateFormat.PKCS8,
        encryption_algorithm=serialization.NoEncryption(),
    ).decode("utf-8")
    public_pem = private_key.public_key().public_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PublicFormat.SubjectPublicKeyInfo,
    ).decode("utf-8")
    return private_pem, public_pem


def _make_guest_token(private_pem: str) -> str:
    now = datetime.now(UTC)
    return jwt.encode(
        {
            "sub": "guest",
            "role": "guest",
            "iss": "goplay-client",
            "aud": "goplay-server",
            "iat": int(now.timestamp()),
            "exp": int((now + timedelta(minutes=5)).timestamp()),
        },
        private_pem,
        algorithm="EdDSA",
    )


@pytest.fixture()
def client(
    monkeypatch: pytest.MonkeyPatch,
    ed25519_keys: tuple[str, str],
) -> TestClient:
    _, public_pem = ed25519_keys
    monkeypatch.setenv("INTERNAL_JWT_PUBLIC_KEY", public_pem)
    get_settings.cache_clear()

    app = create_app()

    async def override_db() -> Any:
        yield object()

    app.dependency_overrides[get_db] = override_db
    return TestClient(app)


def test_login_requires_internal_token(client: TestClient) -> None:
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@goplay.test", "password": "secret"},
    )
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_auth_service_login_flows(monkeypatch: pytest.MonkeyPatch) -> None:
    user = User(
        id=uuid4(),
        email="admin@goplay.test",
        password_hash=hash_password("correct-password"),
        name="Admin User",
        role=UserRole.ADMIN,
        email_verified=True,
        is_blocked=False,
    )

    service = AuthService(session=None)  # type: ignore[arg-type]

    async def fake_get_by_email(email: str) -> User | None:
        return user if email == "admin@goplay.test" else None

    monkeypatch.setattr(service._repo, "get_by_email", fake_get_by_email)

    result = await service.authenticate("admin@goplay.test", "correct-password")
    assert result.email == "admin@goplay.test"
    assert result.role == UserRole.ADMIN

    with pytest.raises(Exception) as wrong_pw:
        await service.authenticate("admin@goplay.test", "wrong-password")
    assert getattr(wrong_pw.value, "status_code", None) == 401

    user.is_blocked = True
    with pytest.raises(Exception) as blocked:
        await service.authenticate("admin@goplay.test", "correct-password")
    assert getattr(blocked.value, "status_code", None) == 403


def test_login_endpoint_returns_user(
    client: TestClient,
    ed25519_keys: tuple[str, str],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    private_pem, _ = ed25519_keys
    user = User(
        id=uuid4(),
        email="admin@goplay.test",
        password_hash=hash_password("correct-password"),
        name="Admin User",
        role=UserRole.ADMIN,
        email_verified=True,
        is_blocked=False,
    )

    async def fake_get_by_email(_self: Any, email: str) -> User | None:
        return user if email == "admin@goplay.test" else None

    from app.modules.auth.repository import AuthRepository

    monkeypatch.setattr(AuthRepository, "get_by_email", fake_get_by_email)

    token = _make_guest_token(private_pem)
    response = client.post(
        "/api/v1/auth/login",
        headers={"Authorization": f"Bearer {token}"},
        json={"email": "admin@goplay.test", "password": "correct-password"},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["email"] == "admin@goplay.test"
    assert body["role"] == "admin"
    assert "password_hash" not in body
