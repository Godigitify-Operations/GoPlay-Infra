"""Helpers for the public website API tests."""

from fastapi.testclient import TestClient

from tests.admin_utils import logged_in_client


def publish_product(client: TestClient, category: str = "Cricket", **extra: object) -> dict:  # type: ignore[type-arg]
    options = client.get("/api/admin/options").json()
    category_id = next(c["id"] for c in options["categories"] if c["name"] == category)
    body = {
        "name": "Practice pitch",
        "slug": "practice-pitch",
        "category_id": category_id,
        "status": "published",
        **extra,
    }
    response = client.post("/api/admin/products", json=body)
    assert response.status_code == 201, response.text
    return response.json()  # type: ignore[no-any-return]


def admin(url: str) -> TestClient:
    return logged_in_client(url)


def enquiry(**overrides: object) -> dict[str, object]:
    return {
        "type": "quote",
        "name": "Asha Rao",
        "email": "asha@example.com",
        "phone": "+91 98765 43210",
        "consent": True,
        **overrides,
    }
