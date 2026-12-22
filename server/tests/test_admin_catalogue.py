from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from prisma.models import AuditLog, Job, Redirect
from tests.admin_utils import logged_in_client
from tests.db_utils import run_in_session

INTERNAL = {"x-internal-secret": "test-internal-secret"}


def _upload(client, key: str, mime: str = "image/jpeg", name: str = "court.jpg") -> int:  # type: ignore[no-untyped-def]
    response = client.post(
        "/api/internal/media",
        json={
            "file_key": key,
            "url": f"https://utfs.io/f/{key}",
            "name": name,
            "mime_type": mime,
            "size_bytes": 1234,
        },
        headers=INTERNAL,
    )
    assert response.status_code == 201, response.text
    return int(response.json()["id"])


def test_seeded_lists(clean_db: str) -> None:
    client = logged_in_client(clean_db)
    cats = client.get("/api/admin/categories").json()
    assert cats["total"] == 26
    assert cats["items"][0]["name"] == "Cricket"
    services = client.get("/api/admin/services", params={"group": "fitness"}).json()
    assert [s["slug"] for s in services["items"]] == ["outdoor-gym-equipment"]
    options = client.get("/api/admin/options").json()
    assert len(options["categories"]) == 26 and len(options["service_groups"]) == 5


def test_product_round_trip_keeps_order_and_links(clean_db: str) -> None:
    client = logged_in_client(clean_db)
    options = client.get("/api/admin/options").json()
    cricket = next(c["id"] for c in options["categories"] if c["name"] == "Cricket")
    turf = next(s["id"] for s in options["services"] if s["name"] == "Artificial turf")
    a, b = _upload(client, "key-a"), _upload(client, "key-b")
    sheet = _upload(client, "key-pdf", mime="application/pdf", name="datasheet.pdf")

    body = {
        "name": "Cricket practice pitch",
        "slug": "Practice-Pitch",
        "category_id": cricket,
        "specs": [{"label": "Zeta", "value": "1"}, {"label": "Alpha", "value": "2"}],
        "variants": ["22 yards", "Half pitch"],
        "datasheet_id": sheet,
        "gallery_ids": [b, a],
        "service_ids": [turf],
        "status": "published",
        "seo": {"title": "Practice pitch", "description": "For academies"},
    }
    created = client.post("/api/admin/products", json=body)
    assert created.status_code == 201, created.text
    product = created.json()
    assert product["slug"] == "practice-pitch"  # slugs are lower-cased
    assert [s["label"] for s in product["specs"]] == ["Zeta", "Alpha"]
    assert [m["id"] for m in product["gallery"]] == [b, a]
    assert product["datasheet"]["type"] == "document"
    assert product["service_ids"] == [turf]
    assert product["seo"]["title"] == "Practice pitch"

    # The service now lists the product too (many-to-many).
    service = client.get(f"/api/admin/services/{turf}").json()
    assert service["product_ids"] == [product["id"]]

    duplicate = client.post("/api/admin/products", json={**body, "sku": None})
    assert duplicate.status_code == 409
    assert "slug" in duplicate.json()["detail"]


def test_unknown_ids_are_rejected_clearly(clean_db: str) -> None:
    client = logged_in_client(clean_db)
    response = client.post(
        "/api/admin/products", json={"name": "X", "slug": "x", "category_id": 99999}
    )
    assert response.status_code == 422
    assert "category_id" in str(response.json())


def test_renaming_a_published_category_redirects_old_urls(clean_db: str) -> None:
    client = logged_in_client(clean_db)
    options = client.get("/api/admin/options").json()
    cat_id = next(c["id"] for c in options["categories"] if c["name"] == "Kid's Play")
    category = client.get(f"/api/admin/categories/{cat_id}").json()
    client.post(
        "/api/admin/products",
        json={"name": "Sand pit", "slug": "sand-pit", "category_id": cat_id, "status": "published"},
    )

    update = {k: category[k] for k in ("name", "group", "summary", "sort_order", "status")}
    for slug in ("kids-play-areas", "kids-play"):  # rename, then rename back
        response = client.put(f"/api/admin/categories/{cat_id}", json={**update, "slug": slug})
        assert response.status_code == 200, response.text

    async def redirects(db: AsyncSession) -> dict[str, str]:
        rows = (await db.execute(select(Redirect))).scalars()
        return {r.from_path: r.to_path for r in rows}

    # Renamed back: the live URL never redirects, and there are no chains.
    assert run_in_session(clean_db, redirects) == {
        "/products/kids-play-areas": "/products/kids-play",
        "/products/kids-play-areas/sand-pit": "/products/kids-play/sand-pit",
    }


def test_category_with_products_cannot_be_deleted(clean_db: str) -> None:
    client = logged_in_client(clean_db)
    cats = client.get("/api/admin/categories", params={"q": "golf"}).json()["items"]
    golf = cats[0]["id"]
    client.post(
        "/api/admin/products",
        json={"name": "Putting green", "slug": "putting-green", "category_id": golf},
    )
    response = client.delete(f"/api/admin/categories/{golf}")
    assert response.status_code == 409
    assert "1 product" in response.json()["detail"]


def test_project_links_and_audit(clean_db: str) -> None:
    client = logged_in_client(clean_db)
    industry = client.post(
        "/api/admin/industries", json={"name": "Schools", "slug": "schools"}
    ).json()
    options = client.get("/api/admin/options").json()
    football = next(c["id"] for c in options["categories"] if c["name"] == "Football")
    turf = next(s["id"] for s in options["services"] if s["name"] == "Artificial turf")
    response = client.post(
        "/api/admin/projects",
        json={
            "title": "DPS football ground",
            "slug": "dps-football-ground",
            "year": 2025,
            "industry_id": industry["id"],
            "service_ids": [turf],
            "category_ids": [football],
            "featured": True,
        },
    )
    assert response.status_code == 201, response.text
    project = response.json()
    assert project["category_ids"] == [football] and project["service_ids"] == [turf]

    async def actions(db: AsyncSession) -> list[tuple[str, str]]:
        rows = (await db.execute(select(AuditLog).order_by(AuditLog.id))).scalars()
        return [(r.action, r.entity) for r in rows]

    assert ("create", "project") in run_in_session(clean_db, actions)


def test_internal_media_needs_the_secret_and_is_idempotent(clean_db: str) -> None:
    client = logged_in_client(clean_db)
    body = {
        "file_key": "k1",
        "url": "https://utfs.io/f/k1",
        "name": "hero.glb",
        "mime_type": "application/octet-stream",
        "size_bytes": 10,
    }
    assert client.post("/api/internal/media", json=body).status_code == 403
    assert (
        client.post(
            "/api/internal/media", json=body, headers={"x-internal-secret": "wrong"}
        ).status_code
        == 403
    )
    first = client.post("/api/internal/media", json=body, headers=INTERNAL).json()
    again = client.post("/api/internal/media", json=body, headers=INTERNAL).json()
    assert first["id"] == again["id"]
    assert first["type"] == "model_3d"


def test_deleting_media_queues_file_removal(clean_db: str) -> None:
    client = logged_in_client(clean_db)
    media_id = _upload(client, "to-delete")
    assert (
        client.patch(f"/api/admin/media/{media_id}", json={"alt": " Court "}).json()["alt"]
        == "Court"
    )
    assert client.delete(f"/api/admin/media/{media_id}").status_code == 204
    assert client.get("/api/admin/media").json()["total"] == 0

    async def jobs(db: AsyncSession) -> list[dict[str, object]]:
        stmt = select(Job).where(Job.kind == "uploadthing.delete_files")
        return [j.payload for j in (await db.execute(stmt)).scalars()]

    assert run_in_session(clean_db, jobs) == [{"file_keys": ["to-delete"]}]


def test_media_folders_filter_count_and_move(clean_db: str) -> None:
    client = logged_in_client(clean_db)

    def upload(key: str, folder: str | None) -> dict[str, object]:
        body: dict[str, object] = {
            "file_key": key,
            "url": f"https://utfs.io/f/{key}",
            "name": f"{key}.jpg",
            "mime_type": "image/jpeg",
            "size_bytes": 1,
        }
        if folder is not None:
            body["folder"] = folder
        response = client.post("/api/internal/media", json=body, headers=INTERNAL)
        assert response.status_code == 201, response.text
        return response.json()  # type: ignore[no-any-return]

    assert upload("loose", None)["folder"] == "misc"
    turf = upload("turf", "products/cricket/cricket-turf")
    upload("pitch", "products/cricket")
    upload("swing", "products/swings")

    # Bad paths are refused: unknown root, capitals, "..", too deep.
    for bad in ["uploads/x", "products/Cricket", "products/../about", "about/a/b/c/d", "site"]:
        body = {
            "file_key": bad,
            "url": "u",
            "mime_type": "image/png",
            "size_bytes": 1,
            "folder": bad,
        }
        assert client.post("/api/internal/media", json=body, headers=INTERNAL).status_code == 422

    def names(**query: str) -> list[str]:
        items = client.get("/api/admin/media", params=query).json()["items"]
        return sorted(m["file_name"] for m in items)

    assert names(folder="products/cricket") == ["pitch.jpg", "turf.jpg"]
    assert names(folder="products") == ["pitch.jpg", "swing.jpg", "turf.jpg"]
    assert names(folder="products/cricket/cricket-turf") == ["turf.jpg"]

    folders = client.get("/api/admin/media/folders").json()
    assert {"folder": "products/cricket", "count": 1} in folders
    assert [f["folder"] for f in folders] == sorted(f["folder"] for f in folders)

    # Moving one file (PATCH) and several (POST /move) queues UploadThing renames.
    moved = client.patch(f"/api/admin/media/{turf['id']}", json={"folder": "about"}).json()
    assert moved["folder"] == "about" and moved["alt"] is None
    ids = [
        m["id"]
        for m in client.get("/api/admin/media", params={"folder": "products"}).json()["items"]
    ]
    response = client.post(
        "/api/admin/media/move", json={"ids": ids, "folder": "projects/dps-school"}
    )
    assert response.status_code == 200 and {m["folder"] for m in response.json()} == {
        "projects/dps-school"
    }
    assert (
        client.post("/api/admin/media/move", json={"ids": ids, "folder": "nope"}).status_code == 422
    )

    async def renames(db: AsyncSession) -> list[dict[str, Any]]:
        stmt = select(Job).where(Job.kind == "uploadthing.rename_files").order_by(Job.id)
        return [j.payload for j in (await db.execute(stmt)).scalars()]

    first, second = run_in_session(clean_db, renames)
    assert first == {"updates": [{"file_key": "turf", "new_name": "about/turf.jpg"}]}
    assert sorted(u["new_name"] for u in second["updates"]) == [
        "projects/dps-school/pitch.jpg",
        "projects/dps-school/swing.jpg",
    ]
