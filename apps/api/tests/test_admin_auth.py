from fastapi.testclient import TestClient

from app.main import app
from tests.admin_utils import PASSWORD, logged_in_client, make_admin


def test_login_sets_cookies_and_me_works(clean_db: str) -> None:
    make_admin(clean_db)
    client = TestClient(app)
    response = client.post(
        "/api/auth/login", json={"email": "ADMIN@Example.com", "password": PASSWORD}
    )
    assert response.status_code == 200
    assert response.json()["role"]["slug"] == "super_admin"
    set_cookie = response.headers.get_list("set-cookie")
    session_cookie = next(c for c in set_cookie if c.startswith("gp_admin="))
    assert "HttpOnly" in session_cookie and "SameSite=lax" in session_cookie
    csrf_cookie = next(c for c in set_cookie if c.startswith("gp_admin_csrf="))
    assert "HttpOnly" not in csrf_cookie

    me = client.get("/api/auth/me")
    assert me.status_code == 200
    assert me.json()["email"] == "admin@example.com"


def test_wrong_password_and_unknown_email_look_the_same(clean_db: str) -> None:
    make_admin(clean_db)
    client = TestClient(app)
    wrong = client.post("/api/auth/login", json={"email": "admin@example.com", "password": "x"})
    unknown = client.post("/api/auth/login", json={"email": "nobody@example.com", "password": "x"})
    assert wrong.status_code == unknown.status_code == 401
    assert wrong.json() == unknown.json()


def test_inactive_admin_cannot_log_in(clean_db: str) -> None:
    make_admin(clean_db, active=False)
    response = TestClient(app).post(
        "/api/auth/login", json={"email": "admin@example.com", "password": PASSWORD}
    )
    assert response.status_code == 401


def test_login_is_rate_limited_per_email(clean_db: str) -> None:
    make_admin(clean_db)
    client = TestClient(app)
    codes = [
        client.post(
            "/api/auth/login", json={"email": "admin@example.com", "password": "wrong"}
        ).status_code
        for _ in range(9)
    ]
    assert codes[:8] == [401] * 8
    assert codes[8] == 429
    # Even the right password is refused while limited.
    right = client.post(
        "/api/auth/login", json={"email": "admin@example.com", "password": PASSWORD}
    )
    assert right.status_code == 429


def test_no_cookie_means_401(clean_db: str) -> None:
    assert TestClient(app).get("/api/admin/dashboard").status_code == 401


def test_write_without_csrf_token_is_refused(clean_db: str) -> None:
    client = logged_in_client(clean_db)
    del client.headers["x-csrf-token"]
    response = client.post("/api/admin/industries", json={"name": "Schools", "slug": "schools"})
    assert response.status_code == 403


def test_write_from_another_site_is_refused(clean_db: str) -> None:
    client = logged_in_client(clean_db)
    response = client.post(
        "/api/admin/industries",
        json={"name": "Schools", "slug": "schools"},
        headers={"origin": "https://evil.example"},
    )
    assert response.status_code == 403
    ok = client.post(
        "/api/admin/industries",
        json={"name": "Schools", "slug": "schools"},
        headers={"origin": "http://localhost:3000"},
    )
    assert ok.status_code == 201


def test_logout_ends_the_session(clean_db: str) -> None:
    client = logged_in_client(clean_db)
    cookie = client.cookies["gp_admin"]
    assert client.post("/api/auth/logout").status_code == 204
    # The old token no longer works even if someone kept a copy.
    stale = TestClient(app, cookies={"gp_admin": cookie})
    assert stale.get("/api/auth/me").status_code == 401


def test_role_permissions(clean_db: str) -> None:
    content = logged_in_client(clean_db, email="content@example.com", role="content")
    body = {"name": "Padel", "slug": "padel", "group": "sports_products"}
    assert content.post("/api/admin/categories", json=body).status_code == 403
    assert content.get("/api/admin/categories").status_code == 200  # reading is allowed
    assert (
        content.post(
            "/api/admin/industries", json={"name": "Schools", "slug": "schools"}
        ).status_code
        == 201
    )

    catalogue = logged_in_client(clean_db, email="cat@example.com", role="catalogue")
    assert catalogue.post("/api/admin/categories", json=body).status_code == 201
