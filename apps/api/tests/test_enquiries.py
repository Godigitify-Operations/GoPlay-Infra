"""Quote/contact form: anti-spam, numbering, emails queued, admin inbox."""

from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.main import app
from app.models import EmailOutbox, Enquiry, Job
from tests.db_utils import run_in_session
from tests.public_utils import admin, enquiry, publish_product

ORIGIN = {"origin": "http://localhost:3000"}


def _outbox(url: str) -> list[tuple[str, str, dict]]:  # type: ignore[type-arg]
    async def q(db: AsyncSession) -> list[tuple[str, str, dict]]:  # type: ignore[type-arg]
        rows = await db.execute(select(EmailOutbox).order_by(EmailOutbox.id))
        return [(r.to_email, r.template, r.params) for r in rows.scalars()]

    return run_in_session(url, q)


def _count(url: str, model: type) -> int:
    async def q(db: AsyncSession) -> int:
        return len((await db.execute(select(model))).scalars().all())

    return run_in_session(url, q)


def test_quote_gets_reference_links_and_emails(clean_db: str) -> None:
    publish_product(admin(clean_db))
    client = TestClient(app)
    response = client.post(
        "/api/public/enquiries",
        headers=ORIGIN,
        json=enquiry(
            product_slug="cricket/practice-pitch",
            service_slug="artificial-turf",
            source_page="/products/cricket/practice-pitch",
            utm={"utm_source": "google"},
        ),
    )
    assert response.status_code == 201, response.text
    assert response.json() == {"reference": "GP-ENQ-0001"}
    second = client.post("/api/public/enquiries", headers=ORIGIN, json=enquiry(type="contact"))
    assert second.json() == {"reference": "GP-ENQ-0002"}

    emails = _outbox(clean_db)
    assert [(to, t) for to, t, _ in emails[:3]] == [
        ("team@example.com", "enquiry_team_alert"),
        ("sales@example.com", "enquiry_team_alert"),
        ("asha@example.com", "enquiry_confirmation"),
    ]
    alert = emails[0][2]
    assert alert["about"] == "Practice pitch" and alert["_reply_to"] == "asha@example.com"
    assert alert["admin_url"].startswith("http://localhost:3000/admin/enquiries/")


def test_honeypot_saves_nothing(clean_db: str) -> None:
    response = TestClient(app).post(
        "/api/public/enquiries", headers=ORIGIN, json=enquiry(website="http://spam.example.com")
    )
    assert response.status_code == 201
    assert _count(clean_db, Enquiry) == 0 and _outbox(clean_db) == []


def test_consent_required_and_validation(clean_db: str) -> None:
    client = TestClient(app)
    assert (
        client.post(
            "/api/public/enquiries", headers=ORIGIN, json=enquiry(consent=False)
        ).status_code
        == 422
    )
    assert (
        client.post(
            "/api/public/enquiries", headers=ORIGIN, json=enquiry(email="not-an-email")
        ).status_code
        == 422
    )
    assert (
        client.post(
            "/api/public/enquiries", headers=ORIGIN, json=enquiry(phone="call me")
        ).status_code
        == 422
    )


def test_cross_site_post_refused(clean_db: str) -> None:
    response = TestClient(app).post(
        "/api/public/enquiries", headers={"origin": "https://evil.example.com"}, json=enquiry()
    )
    assert response.status_code == 403


def test_rate_limit_per_ip(clean_db: str) -> None:
    client = TestClient(app)
    codes = [
        client.post(
            "/api/public/enquiries", headers=ORIGIN, json=enquiry(email=f"p{i}@example.com")
        ).status_code
        for i in range(6)
    ]
    assert codes == [201] * 5 + [429]


def test_admin_inbox_status_note_and_assign(clean_db: str) -> None:
    TestClient(app).post("/api/public/enquiries", headers=ORIGIN, json=enquiry())
    client = admin(clean_db)
    listing = client.get("/api/admin/enquiries", params={"q": "asha"}).json()
    assert listing["total"] == 1
    enquiry_id = listing["items"][0]["id"]
    me = client.get("/api/auth/me").json()

    updated = client.patch(
        f"/api/admin/enquiries/{enquiry_id}",
        json={
            "status": "contacted",
            "assigned_to_id": me["id"],
            "note": "Called, site visit Monday",
        },
    )
    assert updated.status_code == 200, updated.text
    body = updated.json()
    assert body["status"] == "contacted" and body["assigned_to_name"] == "Test Admin"
    assert body["notes"][0]["status_from"] == "new" and body["notes"][0]["status_to"] == "contacted"
    assert body["notes"][0]["note"] == "Called, site visit Monday"

    # Leaving a field out keeps it; null unassigns.
    kept = client.patch(f"/api/admin/enquiries/{enquiry_id}", json={"note": "Quote sent"}).json()
    assert kept["assigned_to_id"] == me["id"] and len(kept["notes"]) == 2
    cleared = client.patch(f"/api/admin/enquiries/{enquiry_id}", json={"assigned_to_id": None})
    assert cleared.json()["assigned_to_id"] is None
    counts = {c["status"]: c["count"] for c in client.get("/api/admin/enquiries/counts").json()}
    assert counts["contacted"] == 1 and counts["new"] == 0


def test_enquiry_role_permissions(clean_db: str) -> None:
    from tests.admin_utils import logged_in_client

    TestClient(app).post("/api/public/enquiries", headers=ORIGIN, json=enquiry())
    catalogue = logged_in_client(clean_db, email="cat@example.com", role="catalogue")
    assert catalogue.get("/api/admin/enquiries").status_code == 403
    sales = logged_in_client(clean_db, email="sales@example.com", role="enquiry")
    assert sales.get("/api/admin/enquiries").status_code == 200
    assert (
        sales.post(
            "/api/admin/faqs", json={"question": "q", "answer": "a", "topic": "t"}
        ).status_code
        == 403
    )


def test_admin_writes_queue_cache_refresh(clean_db: str) -> None:
    client = admin(clean_db)
    publish_product(client)
    client.post("/api/admin/faqs", json={"question": "q", "answer": "a", "topic": "t"})

    async def q(db: AsyncSession) -> list[dict]:  # type: ignore[type-arg]
        return [j.payload for j in (await db.execute(select(Job).order_by(Job.id))).scalars()]

    payloads = run_in_session(clean_db, q)
    assert {"tags": ["catalogue", "redirects"]} in payloads
    assert {"tags": ["catalogue", "content"]} in payloads
