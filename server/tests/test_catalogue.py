from datetime import UTC, datetime, timedelta
from typing import Any
from uuid import UUID, uuid4

import jwt
import pytest
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from fastapi.testclient import TestClient

from app.core.config import get_settings
from app.core.db import get_db
from app.main import create_app
from app.modules.catalogue.models import (
    Category,
    CategoryStatus,
    Product,
    ProductStatus,
)
from app.modules.catalogue.repository import CatalogueRepository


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


def _make_token(private_pem: str, role: str, sub: str | None = None) -> str:
    now = datetime.now(UTC)
    return jwt.encode(
        {
            "sub": sub or str(uuid4()),
            "role": role,
            "iss": "goplay-client",
            "aud": "goplay-server",
            "iat": int(now.timestamp()),
            "exp": int((now + timedelta(minutes=5)).timestamp()),
        },
        private_pem,
        algorithm="EdDSA",
    )


class _FakeSession:
    async def commit(self) -> None:
        return None

    async def refresh(self, _obj: Any) -> None:
        return None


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
        yield _FakeSession()

    app.dependency_overrides[get_db] = override_db
    return TestClient(app)


def _sample_category(slug: str = "sports", name: str = "Sports") -> Category:
    now = datetime.now(UTC)
    return Category(
        id=uuid4(),
        parent_id=None,
        name=name,
        slug=slug,
        description="Turf, mats, goals, hoops, and court items",
        image_url="/images/catalogue/football.jpg",
        status=CategoryStatus.PUBLISHED,
        sort_order=1,
        created_at=now,
        updated_at=now,
    )


def _sample_product(
    category: Category,
    slug: str = "cricket-turf",
    name: str = "Cricket Turf",
    sort_order: int = 1,
    status: ProductStatus = ProductStatus.PUBLISHED,
) -> Product:
    now = datetime.now(UTC)
    product = Product(
        id=uuid4(),
        category_id=category.id,
        name=name,
        slug=slug,
        sub_category="Cricket",
        summary="Short, dense artificial grass for pitches and practice lanes.",
        image_url="/images/catalogue/football.jpg",
        status=status,
        is_featured=True,
        sort_order=sort_order,
        specifications=[{"id": "s-1", "label": "Surface", "value": "Artificial grass"}],
        datasheet={"title": "Datasheet", "url": "/datasheets/cricket-turf.pdf"},
        faqs=[{"id": "f-1", "question": "Cut to length?", "answer": "Yes."}],
        related_slugs=["practice-net-cage"],
        created_at=now,
        updated_at=now,
    )
    product.category = category
    return product


def test_catalogue_requires_admin_auth(
    client: TestClient,
    ed25519_keys: tuple[str, str],
) -> None:
    private_pem, _ = ed25519_keys

    assert client.get("/api/v1/admin/products").status_code == 401
    assert client.get("/api/v1/admin/categories").status_code == 401

    guest_token = _make_token(private_pem, "guest", "guest")
    assert (
        client.get(
            "/api/v1/admin/products",
            headers={"Authorization": f"Bearer {guest_token}"},
        ).status_code
        == 403
    )

    customer_token = _make_token(private_pem, "customer")
    assert (
        client.get(
            "/api/v1/admin/products",
            headers={"Authorization": f"Bearer {customer_token}"},
        ).status_code
        == 403
    )


def test_list_categories_and_products(
    client: TestClient,
    ed25519_keys: tuple[str, str],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    private_pem, _ = ed25519_keys
    admin_token = _make_token(private_pem, "admin")
    category = _sample_category()
    product = _sample_product(category)

    async def fake_list_categories(_self: Any) -> list[tuple[Category, int]]:
        return [(category, 1)]

    async def fake_list_products(_self: Any, **_kwargs: Any) -> tuple[list[Product], int]:
        return [product], 1

    async def fake_summary(_self: Any) -> tuple[int, int, int, int]:
        return 1, 1, 0, 1

    monkeypatch.setattr(CatalogueRepository, "list_categories", fake_list_categories)
    monkeypatch.setattr(CatalogueRepository, "list_products", fake_list_products)
    monkeypatch.setattr(CatalogueRepository, "get_products_summary", fake_summary)

    cat_res = client.get(
        "/api/v1/admin/categories",
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert cat_res.status_code == 200
    assert cat_res.json()[0]["slug"] == "sports"
    assert cat_res.json()[0]["product_count"] == 1

    prod_res = client.get(
        "/api/v1/admin/products",
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert prod_res.status_code == 200
    body = prod_res.json()
    assert body["total"] == 1
    assert body["items"][0]["slug"] == "cricket-turf"
    assert body["items"][0]["category_slug"] == "sports"
    assert body["summary"]["published_count"] == 1


def test_create_product_and_duplicate_conflict(
    client: TestClient,
    ed25519_keys: tuple[str, str],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    private_pem, _ = ed25519_keys
    admin_token = _make_token(private_pem, "admin")
    category = _sample_category()
    store: dict[UUID, Product] = {}

    async def fake_get_by_slug(_self: Any, slug: str) -> Product | None:
        return next((p for p in store.values() if p.slug == slug), None)

    async def fake_get_cat_by_slug(_self: Any, slug: str) -> Category | None:
        return category if slug == "sports" else None

    async def fake_max_order(_self: Any) -> int:
        return len(store)

    def fake_add(_self: Any, product: Product) -> Product:
        now = datetime.now(UTC)
        product.id = uuid4()
        product.created_at = now
        product.updated_at = now
        product.category = category
        store[product.id] = product
        return product

    async def fake_get_by_id(_self: Any, product_id: UUID) -> Product | None:
        return store.get(product_id)

    monkeypatch.setattr(CatalogueRepository, "get_product_by_slug", fake_get_by_slug)
    monkeypatch.setattr(CatalogueRepository, "get_category_by_slug", fake_get_cat_by_slug)
    monkeypatch.setattr(CatalogueRepository, "get_max_sort_order", fake_max_order)
    monkeypatch.setattr(CatalogueRepository, "add_product", fake_add)
    monkeypatch.setattr(CatalogueRepository, "get_product_by_id", fake_get_by_id)

    payload = {
        "name": "Football Turf",
        "slug": "football-turf",
        "category_slug": "sports",
        "sub_category": "Football",
        "summary": "Artificial turf rolls.",
        "image_url": "/images/catalogue/football.jpg",
        "status": "draft",
        "is_featured": False,
        "specs": [],
        "datasheet": None,
        "faqs": [],
        "related_slugs": [],
    }
    headers = {"Authorization": f"Bearer {admin_token}"}
    res = client.post("/api/v1/admin/products", headers=headers, json=payload)
    assert res.status_code == 201
    created = res.json()
    assert created["slug"] == "football-turf"
    assert created["sort_order"] == 1

    # Duplicate slug returns 409
    dup_res = client.post("/api/v1/admin/products", headers=headers, json=payload)
    assert dup_res.status_code == 409

    # Unknown category returns 404
    bad_cat = dict(payload, slug="other-turf", category_slug="unknown")
    cat_res = client.post("/api/v1/admin/products", headers=headers, json=bad_cat)
    assert cat_res.status_code == 404

    # Invalid slug returns 422
    bad_slug = dict(payload, slug="Invalid Slug!")
    slug_res = client.post("/api/v1/admin/products", headers=headers, json=bad_slug)
    assert slug_res.status_code == 422


def test_update_reorder_and_delete_product(
    client: TestClient,
    ed25519_keys: tuple[str, str],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    private_pem, _ = ed25519_keys
    admin_token = _make_token(private_pem, "admin")
    headers = {"Authorization": f"Bearer {admin_token}"}
    category = _sample_category()
    p1 = _sample_product(category, slug="item-one", name="Item One", sort_order=1)
    p2 = _sample_product(category, slug="item-two", name="Item Two", sort_order=2)
    store: dict[UUID, Product] = {p1.id: p1, p2.id: p2}

    async def fake_get_by_id(_self: Any, product_id: UUID) -> Product | None:
        return store.get(product_id)

    async def fake_get_by_ids(_self: Any, ids: list[UUID]) -> list[Product]:
        return [store[i] for i in ids if i in store]

    async def fake_delete(_self: Any, product: Product) -> None:
        store.pop(product.id, None)

    removed_slugs: list[str] = []

    async def fake_remove_related(_self: Any, slug: str) -> None:
        removed_slugs.append(slug)

    async def fake_count_all_products(_self: Any) -> int:
        return len(store)

    monkeypatch.setattr(CatalogueRepository, "get_product_by_id", fake_get_by_id)
    monkeypatch.setattr(CatalogueRepository, "get_products_by_ids", fake_get_by_ids)
    monkeypatch.setattr(CatalogueRepository, "count_all_products", fake_count_all_products)
    monkeypatch.setattr(CatalogueRepository, "delete_product", fake_delete)
    monkeypatch.setattr(CatalogueRepository, "remove_related_slug", fake_remove_related)

    patch_res = client.patch(
        f"/api/v1/admin/products/{p1.id}",
        headers=headers,
        json={"status": "hidden"},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["status"] == "hidden"

    reorder_res = client.post(
        "/api/v1/admin/products/reorder",
        headers=headers,
        json={"ordered_ids": [str(p2.id), str(p1.id)]},
    )
    assert reorder_res.status_code == 204
    assert p2.sort_order == 1
    assert p1.sort_order == 2

    delete_res = client.delete(f"/api/v1/admin/products/{p1.id}", headers=headers)
    assert delete_res.status_code == 204
    assert p1.id not in store
    assert removed_slugs == ["item-one"]


def test_delete_category_with_products_conflicts(
    client: TestClient,
    ed25519_keys: tuple[str, str],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    private_pem, _ = ed25519_keys
    admin_token = _make_token(private_pem, "admin")
    category = _sample_category()

    async def fake_get_cat(_self: Any, _category_id: UUID) -> Category | None:
        return category

    async def fake_count(_self: Any, _category_id: UUID) -> int:
        return 3

    monkeypatch.setattr(CatalogueRepository, "get_category_by_id", fake_get_cat)
    monkeypatch.setattr(CatalogueRepository, "count_products_in_category", fake_count)

    res = client.delete(
        f"/api/v1/admin/categories/{category.id}",
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert res.status_code == 409


def test_whitespace_only_names_rejected(
    client: TestClient,
    ed25519_keys: tuple[str, str],
) -> None:
    private_pem, _ = ed25519_keys
    admin_token = _make_token(private_pem, "admin")
    headers = {"Authorization": f"Bearer {admin_token}"}

    cat_res = client.post(
        "/api/v1/admin/categories",
        headers=headers,
        json={"name": "   ", "slug": "blank-cat"},
    )
    assert cat_res.status_code == 422

    prod_res = client.post(
        "/api/v1/admin/products",
        headers=headers,
        json={
            "name": "   ",
            "slug": "blank-prod",
            "category_slug": "sports",
        },
    )
    assert prod_res.status_code == 422

    patch_cat_res = client.patch(
        f"/api/v1/admin/categories/{uuid4()}",
        headers=headers,
        json={"name": "   "},
    )
    assert patch_cat_res.status_code == 422

    patch_prod_res = client.patch(
        f"/api/v1/admin/products/{uuid4()}",
        headers=headers,
        json={"name": "   "},
    )
    assert patch_prod_res.status_code == 422


def test_reorder_and_update_category_status(
    client: TestClient,
    ed25519_keys: tuple[str, str],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    private_pem, _ = ed25519_keys
    admin_token = _make_token(private_pem, "admin")
    headers = {"Authorization": f"Bearer {admin_token}"}
    c1 = _sample_category(slug="sports", name="Sports")
    c2 = _sample_category(slug="flooring", name="Flooring")
    c2.sort_order = 2
    store: dict[UUID, Category] = {c1.id: c1, c2.id: c2}

    async def fake_get_cat(_self: Any, category_id: UUID) -> Category | None:
        return store.get(category_id)

    async def fake_get_cats(_self: Any, ids: list[UUID]) -> list[Category]:
        return [store[i] for i in ids if i in store]

    async def fake_count(_self: Any, _category_id: UUID) -> int:
        return 0

    async def fake_count_all_cats(_self: Any) -> int:
        return len(store)

    monkeypatch.setattr(CatalogueRepository, "get_category_by_id", fake_get_cat)
    monkeypatch.setattr(CatalogueRepository, "get_categories_by_ids", fake_get_cats)
    monkeypatch.setattr(CatalogueRepository, "count_all_categories", fake_count_all_cats)
    monkeypatch.setattr(CatalogueRepository, "count_products_in_category", fake_count)

    patch_res = client.patch(
        f"/api/v1/admin/categories/{c1.id}",
        headers=headers,
        json={"status": "hidden", "image_url": "https://utfs.io/f/sample.jpg"},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["status"] == "hidden"
    assert patch_res.json()["image_url"] == "https://utfs.io/f/sample.jpg"

    reorder_res = client.post(
        "/api/v1/admin/categories/reorder",
        headers=headers,
        json={"ordered_ids": [str(c2.id), str(c1.id)]},
    )
    assert reorder_res.status_code == 204
    assert c2.sort_order == 1
    assert c1.sort_order == 2


def test_reorder_rejects_duplicates_and_unknown_ids(
    client: TestClient,
    ed25519_keys: tuple[str, str],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    private_pem, _ = ed25519_keys
    admin_token = _make_token(private_pem, "admin")
    headers = {"Authorization": f"Bearer {admin_token}"}
    category = _sample_category()
    p1 = _sample_product(category, slug="item-one", name="Item One", sort_order=1)

    async def fake_get_by_ids(_self: Any, ids: list[UUID]) -> list[Product]:
        return [p1] if p1.id in ids else []

    async def fake_get_cats(_self: Any, ids: list[UUID]) -> list[Category]:
        return [category] if category.id in ids else []

    monkeypatch.setattr(CatalogueRepository, "get_products_by_ids", fake_get_by_ids)
    monkeypatch.setattr(CatalogueRepository, "get_categories_by_ids", fake_get_cats)

    dup_prod = client.post(
        "/api/v1/admin/products/reorder",
        headers=headers,
        json={"ordered_ids": [str(p1.id), str(p1.id)]},
    )
    assert dup_prod.status_code == 422

    unknown_prod = client.post(
        "/api/v1/admin/products/reorder",
        headers=headers,
        json={"ordered_ids": [str(p1.id), str(uuid4())]},
    )
    assert unknown_prod.status_code == 404

    dup_cat = client.post(
        "/api/v1/admin/categories/reorder",
        headers=headers,
        json={"ordered_ids": [str(category.id), str(category.id)]},
    )
    assert dup_cat.status_code == 422

    unknown_cat = client.post(
        "/api/v1/admin/categories/reorder",
        headers=headers,
        json={"ordered_ids": [str(category.id), str(uuid4())]},
    )
    assert unknown_cat.status_code == 404


def test_blank_datasheet_title_rejected(
    client: TestClient,
    ed25519_keys: tuple[str, str],
) -> None:
    private_pem, _ = ed25519_keys
    admin_token = _make_token(private_pem, "admin")
    headers = {"Authorization": f"Bearer {admin_token}"}

    res = client.post(
        "/api/v1/admin/products",
        headers=headers,
        json={
            "name": "Turf",
            "slug": "turf",
            "category_slug": "sports",
            "datasheet": {"title": "   ", "url": "https://example.com/ds.pdf"},
        },
    )
    assert res.status_code == 422


def test_partial_reorder_rejected(
    client: TestClient,
    ed25519_keys: tuple[str, str],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    private_pem, _ = ed25519_keys
    admin_token = _make_token(private_pem, "admin")
    headers = {"Authorization": f"Bearer {admin_token}"}
    category = _sample_category()
    p1 = _sample_product(category, slug="item-one", name="Item One", sort_order=1)

    async def fake_get_by_ids(_self: Any, ids: list[UUID]) -> list[Product]:
        return [p1] if p1.id in ids else []

    async def fake_count_products(_self: Any) -> int:
        return 2

    async def fake_get_cats(_self: Any, ids: list[UUID]) -> list[Category]:
        return [category] if category.id in ids else []

    async def fake_count_cats(_self: Any) -> int:
        return 2

    monkeypatch.setattr(CatalogueRepository, "get_products_by_ids", fake_get_by_ids)
    monkeypatch.setattr(CatalogueRepository, "count_all_products", fake_count_products)
    monkeypatch.setattr(CatalogueRepository, "get_categories_by_ids", fake_get_cats)
    monkeypatch.setattr(CatalogueRepository, "count_all_categories", fake_count_cats)

    assert (
        client.post(
            "/api/v1/admin/products/reorder",
            headers=headers,
            json={"ordered_ids": [str(p1.id)]},
        ).status_code
        == 422
    )
    assert (
        client.post(
            "/api/v1/admin/categories/reorder",
            headers=headers,
            json={"ordered_ids": [str(category.id)]},
        ).status_code
        == 422
    )


def test_category_ancestor_cycle_rejected(
    client: TestClient,
    ed25519_keys: tuple[str, str],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    private_pem, _ = ed25519_keys
    admin_token = _make_token(private_pem, "admin")
    headers = {"Authorization": f"Bearer {admin_token}"}
    root = _sample_category(slug="root", name="Root")
    child = _sample_category(slug="child", name="Child")
    child.parent_id = root.id
    store: dict[UUID, Category] = {root.id: root, child.id: child}

    async def fake_get_cat(_self: Any, category_id: UUID) -> Category | None:
        return store.get(category_id)

    monkeypatch.setattr(CatalogueRepository, "get_category_by_id", fake_get_cat)

    res = client.patch(
        f"/api/v1/admin/categories/{root.id}",
        headers=headers,
        json={"parent_id": str(child.id)},
    )
    assert res.status_code == 422
