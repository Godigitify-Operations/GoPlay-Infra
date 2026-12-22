"""Company content: site settings, the site lists and where they show on the website."""

from typing import Any

from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.main import app
from app.models import AuditLog, Enquiry
from tests.db_utils import run_in_session
from tests.public_utils import admin, enquiry

INTERNAL = {"x-internal-secret": "test-internal-secret"}
ORIGIN = {"origin": "http://localhost:3000"}


def _media(client: TestClient, key: str, folder: str = "home/hero") -> int:
    response = client.post(
        "/api/internal/media",
        json={
            "file_key": key,
            "url": f"https://utfs.io/f/{key}",
            "name": f"{key}.jpg",
            "mime_type": "image/jpeg",
            "size_bytes": 1,
            "folder": folder,
        },
        headers=INTERNAL,
    )
    assert response.status_code == 201, response.text
    return int(response.json()["id"])


def _create(client: TestClient, path: str, **body: Any) -> dict[str, Any]:
    response = client.post(f"/api/admin/{path}", json=body)
    assert response.status_code == 201, response.text
    return response.json()  # type: ignore[no-any-return]


def _settings_body(client: TestClient, **changes: Any) -> dict[str, Any]:
    """The current settings as a PUT body, with changes."""
    out = client.get("/api/admin/settings").json()
    body = {
        k: v
        for k, v in out.items()
        if k
        not in (
            "logo",
            "logo_dark",
            "home_hero_image",
            "about_hero_image",
            "team_photos",
            "office_photos",
            "updated_at",
        )
    }
    body["team_photo_ids"] = [m["id"] for m in out["team_photos"]]
    body["office_photo_ids"] = [m["id"] for m in out["office_photos"]]
    return {**body, **changes}


def test_settings_round_trip_and_public_site(clean_db: str) -> None:
    client = admin(clean_db)
    empty = client.get("/api/admin/settings").json()
    assert empty["phone"] is None and empty["team_photos"] == []

    logo = _media(client, "logo", "brand")
    team = [_media(client, f"team{i}", "about/team") for i in range(3)]
    body = _settings_body(
        client,
        logo_id=logo,
        phone="+91 98765 43210",
        whatsapp="919876543210",
        email="hello@example.com",
        instagram_url="https://instagram.com/goplay",
        facebook_url="  ",
        year_established=2015,
        google_rating="4.8",
        team_photo_ids=[team[2], team[0]],
    )
    saved = client.put("/api/admin/settings", json=body)
    assert saved.status_code == 200, saved.text
    out = saved.json()
    assert out["logo"]["id"] == logo and out["facebook_url"] is None
    assert [m["id"] for m in out["team_photos"]] == [team[2], team[0]]

    # Bad values are refused field by field.
    for bad in (
        {"whatsapp": "+91 98765"},
        {"instagram_url": "http://instagram.com/x"},
        {"google_rating": "5.5"},
        {"gstin": "123"},
        {"logo_id": 999999},
    ):
        response = client.put("/api/admin/settings", json=_settings_body(client, **bad))
        assert response.status_code == 422, (bad, response.text)

    site = TestClient(app).get("/api/public/site").json()
    assert site["logo"]["url"].endswith("/logo")
    assert site["social"] == [{"platform": "instagram", "url": "https://instagram.com/goplay"}]
    assert site["years_experience"] is not None and site["years_experience"] >= 11
    assert site["sports_categories"] >= 0 and site["google_rating"] == "4.8"

    about = TestClient(app).get("/api/public/about").json()
    assert [p["url"] for p in about["team_photos"]] == [
        "https://utfs.io/f/team2",
        "https://utfs.io/f/team0",
    ]

    async def audited(db: AsyncSession) -> int:
        stmt = select(AuditLog).where(AuditLog.entity == "site_settings")
        return len((await db.execute(stmt)).scalars().all())

    assert run_in_session(clean_db, audited) == 1


def test_home_sections_show_published_items_in_order(clean_db: str) -> None:
    client = admin(clean_db)
    options = client.get("/api/admin/options").json()
    cricket = next(c["id"] for c in options["categories"] if c["name"] == "Cricket")
    _create(client, "home-sports", name="Football", sort_order=2, status="published")
    _create(
        client,
        "home-sports",
        name="Cricket",
        category_id=cricket,
        image_id=_media(client, "cricket", "home/sports"),
        sort_order=1,
        status="published",
    )
    _create(client, "home-sports", name="Draft sport", status="draft")
    _create(
        client, "testimonials", name="A", quote="Great work", show_on_home=True, status="published"
    )
    _create(client, "testimonials", name="B", quote="Not on home", status="published")
    _create(client, "client-logos", name="DPS", status="published")

    assert (
        client.post("/api/admin/home-sports", json={"name": "X", "category_id": 999999}).status_code
        == 422
    )
    assert (
        client.post(
            "/api/admin/testimonials", json={"name": "X", "quote": "Q", "rating": 6}
        ).status_code
        == 422
    )

    home = TestClient(app).get("/api/public/home/sections").json()
    assert [s["name"] for s in home["sports"]] == ["Cricket", "Football"]
    assert home["sports"][0]["image"]["url"].endswith("/cricket")
    assert [t["name"] for t in home["testimonials"]] == ["A"]
    assert [c["name"] for c in home["clients"]] == ["DPS"]


def test_list_update_and_delete(clean_db: str) -> None:
    client = admin(clean_db)
    leader = _create(client, "leaders", name="Ravi", role="Founder", status="published")
    body = {"name": "Ravi Kumar", "role": "Founder and CEO", "status": "published"}
    updated = client.put(f"/api/admin/leaders/{leader['id']}", json=body).json()
    assert updated["name"] == "Ravi Kumar" and updated["role"] == "Founder and CEO"
    _create(client, "milestones", year=2020, title="100 projects", status="published")
    _create(client, "milestones", year=2015, title="Founded", status="published")

    about = TestClient(app).get("/api/public/about").json()
    assert [p["name"] for p in about["leaders"]] == ["Ravi Kumar"]
    assert [m["year"] for m in about["milestones"]] == [2015, 2020]

    assert client.delete(f"/api/admin/leaders/{leader['id']}").status_code == 204
    assert client.get(f"/api/admin/leaders/{leader['id']}").status_code == 404
    assert client.get("/api/admin/leaders").json() == []


def test_certification_needs_its_certificate_to_publish(clean_db: str) -> None:
    client = admin(clean_db)
    response = client.post(
        "/api/admin/certifications", json={"name": "ISO 9001", "status": "published"}
    )
    assert response.status_code == 422
    _create(client, "certifications", name="ISO 9001")  # a draft is fine
    pdf = _media(client, "iso", "about/certifications")
    _create(client, "certifications", name="FIFA Quality", document_id=pdf, status="published")
    certs = TestClient(app).get("/api/public/home/sections").json()["certifications"]
    assert [c["name"] for c in certs] == ["FIFA Quality"]
    assert certs[0]["document"]["url"].endswith("/iso")


def test_project_and_industry_pages_show_new_details(clean_db: str) -> None:
    client = admin(clean_db)
    industry = _create(client, "industries", name="Schools", slug="schools", status="published")
    before = _media(client, "before", "projects/dps/before")
    project = _create(
        client,
        "projects",
        title="DPS Noida",
        slug="dps-noida",
        client_name="Delhi Public School",
        area_sqft=12000,
        duration="6 weeks",
        before_image_id=before,
        video_url="https://youtu.be/abc",
        industry_id=industry["id"],
        status="published",
    )
    assert (
        client.post(
            "/api/admin/projects",
            json={"title": "X", "slug": "x", "video_url": "https://vimeo.com/1"},
        ).status_code
        == 422
    )
    _create(
        client,
        "testimonials",
        name="Principal",
        quote="Lovely turf",
        project_id=project["id"],
        industry_id=industry["id"],
        status="published",
    )
    _create(
        client,
        "industry-packages",
        industry_id=industry["id"],
        name="Starter playground",
        items=["Swings", "Slides"],
        status="published",
    )
    assert (
        len(
            client.get(
                "/api/admin/industry-packages", params={"industry_id": industry["id"]}
            ).json()
        )
        == 1
    )
    assert client.get("/api/admin/industry-packages", params={"industry_id": 999999}).json() == []

    public = TestClient(app)
    page = public.get("/api/public/projects/dps-noida").json()
    assert page["client_name"] is None  # the client hasn't agreed to be named
    assert page["area_sqft"] == 12000 and page["duration"] == "6 weeks"
    assert page["before_image"]["url"].endswith("/before")
    assert page["video_url"] == "https://youtu.be/abc"
    assert [t["quote"] for t in page["testimonials"]] == ["Lovely turf"]

    body = {**client.get(f"/api/admin/projects/{project['id']}").json()}
    body = {
        k: v
        for k, v in body.items()
        if k not in ("id", "seo", "gallery", "before_image", "video", "created_at", "updated_at")
    }
    body |= {"client_permission": True, "before_image_id": before, "seo": {}}
    assert client.put(f"/api/admin/projects/{project['id']}", json=body).status_code == 200
    assert (
        public.get("/api/public/projects/dps-noida").json()["client_name"] == "Delhi Public School"
    )

    industry_page = public.get("/api/public/industries/schools").json()
    assert industry_page["packages"][0]["items"] == ["Swings", "Slides"]
    assert [t["name"] for t in industry_page["testimonials"]] == ["Principal"]


def test_quote_budget_is_saved(clean_db: str) -> None:
    public = TestClient(app)
    ok = public.post("/api/public/enquiries", headers=ORIGIN, json=enquiry(budget="5-15-lakh"))
    assert ok.status_code == 201, ok.text
    bad = public.post("/api/public/enquiries", headers=ORIGIN, json=enquiry(budget="lots"))
    assert bad.status_code == 422

    async def budgets(db: AsyncSession) -> list[str | None]:
        return [e.budget for e in (await db.execute(select(Enquiry))).scalars()]

    assert run_in_session(clean_db, budgets) == ["5-15-lakh"]


def test_content_role_can_edit_site_but_enquiry_role_cannot(clean_db: str) -> None:
    from tests.admin_utils import logged_in_client

    content = logged_in_client(clean_db, email="content@example.com", role="content")
    assert content.post("/api/admin/client-logos", json={"name": "DPS"}).status_code == 201
    enquiry_team = logged_in_client(clean_db, email="sales@example.com", role="enquiry")
    assert enquiry_team.post("/api/admin/client-logos", json={"name": "X"}).status_code == 403
