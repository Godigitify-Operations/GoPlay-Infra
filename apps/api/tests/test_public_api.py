"""The public website API: published content only, no login."""

from fastapi.testclient import TestClient

from app.main import app
from tests.public_utils import admin, publish_product


def test_menu_has_seeded_groups_and_counts(clean_db: str) -> None:
    menu = TestClient(app).get("/api/public/menu").json()
    products = sum(len(g["items"]) for g in menu["product_groups"])
    services = sum(len(g["items"]) for g in menu["service_groups"])
    assert (products, services) == (26, 18)
    assert (menu["product_count"], menu["service_count"]) == (26, 18)


def test_drafts_are_hidden(clean_db: str) -> None:
    client = admin(clean_db)
    publish_product(client, status="draft")
    public = TestClient(app)
    assert public.get("/api/public/categories/cricket/products/practice-pitch").status_code == 404
    assert public.get("/api/public/categories/cricket").json()["products"] == []

    publish_product(client, name="Net", slug="net")
    page = public.get("/api/public/categories/cricket/products/net")
    assert page.status_code == 200, page.text
    assert page.json()["name"] == "Net"
    assert public.get("/api/public/categories/no-such-thing").status_code == 404


def test_projects_filters_and_404(clean_db: str) -> None:
    public = TestClient(app)
    listing = public.get("/api/public/projects").json()
    assert listing["items"] == [] and listing["total"] == 0
    assert public.get("/api/public/projects/missing").status_code == 404


def test_seeded_pages_and_sitemap(clean_db: str) -> None:
    public = TestClient(app)
    about = public.get("/api/public/pages/about")
    assert about.status_code == 200
    assert "TODO(content)" in about.json()["blocks"][0]["body"]
    paths = {e["path"] for e in public.get("/api/public/sitemap").json()}
    assert {
        "/about",
        "/privacy",
        "/terms",
        "/products/cricket",
        "/services/artificial-turf",
    } <= paths


def test_faqs_only_general_and_published(clean_db: str) -> None:
    client = admin(clean_db)
    options = client.get("/api/admin/options").json()
    turf = next(s["id"] for s in options["services"] if s["name"] == "Artificial turf")
    base = {"answer": "Yes.", "topic": "General", "status": "published"}
    for body in (
        {**base, "question": "Do you install across India?"},
        {**base, "question": "Draft one?", "status": "draft"},
        {**base, "question": "Turf only?", "service_id": turf},
    ):
        assert client.post("/api/admin/faqs", json=body).status_code == 201
    faqs = TestClient(app).get("/api/public/faqs").json()
    assert [f["question"] for f in faqs] == ["Do you install across India?"]
    service = TestClient(app).get("/api/public/services/artificial-turf").json()
    assert [f["question"] for f in service["faqs"]] == ["Turf only?"]


def test_redirect_lookup_counts_hits(clean_db: str) -> None:
    client = admin(clean_db)
    created = client.post(
        "/api/admin/redirects",
        json={"from_path": "/old-turf/", "to_path": "/services/artificial-turf"},
    )
    assert created.status_code == 201, created.text
    assert created.json()["from_path"] == "/old-turf"
    public = TestClient(app)
    hit = public.get("/api/public/redirects", params={"path": "/old-turf"})
    assert hit.json() == {"to": "/services/artificial-turf", "code": 301}
    assert public.get("/api/public/redirects", params={"path": "/nope"}).status_code == 404
    assert client.get(f"/api/admin/redirects/{created.json()['id']}").json()["hits"] == 1


def test_redirect_validation(clean_db: str) -> None:
    client = admin(clean_db)
    for body in (
        {"from_path": "old", "to_path": "/new"},
        {"from_path": "/a", "to_path": "/a"},
        {"from_path": "//evil.com", "to_path": "/a"},
        {"from_path": "/a", "to_path": "http://insecure.example.com"},
    ):
        assert client.post("/api/admin/redirects", json=body).status_code == 422, body
