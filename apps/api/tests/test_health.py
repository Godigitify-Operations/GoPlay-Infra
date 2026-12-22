from collections.abc import AsyncIterator

import pytest
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_ok() -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["version"]


def test_openapi_served_outside_production() -> None:
    assert client.get("/api/openapi.json").status_code == 200


def test_ready_with_database(migrated_db: str) -> None:
    response = client.get("/api/health/ready")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "database": "ok"}


def test_ready_returns_503_when_database_is_down(monkeypatch: pytest.MonkeyPatch) -> None:
    async def broken_db() -> AsyncIterator[None]:
        raise ConnectionRefusedError("database down")
        yield  # pragma: no cover

    monkeypatch.setattr("app.routers.health.get_db", broken_db)
    response = client.get("/api/health/ready")
    assert response.status_code == 503
    assert response.json() == {"status": "unavailable", "database": "unavailable"}
