"""The visitor IP used for rate limits, with client and server on different hosts."""

from starlette.requests import Request

from app.core.request_meta import client_ip


def _ip(**headers: str) -> str:
    raw = [(k.replace("_", "-").encode(), v.encode("latin-1")) for k, v in headers.items()]
    return str(client_ip(Request({"type": "http", "headers": raw, "client": ("10.0.0.1", 1)})))


def test_visitor_ip_from_our_client_is_used() -> None:
    assert _ip(x_visitor_ip="203.0.113.7", x_visitor_ip_secret="test-internal-secret") == (
        "203.0.113.7"
    )


def test_forged_visitor_ip_is_ignored() -> None:
    assert _ip(x_visitor_ip="203.0.113.7") == "10.0.0.1"
    assert _ip(x_visitor_ip="203.0.113.7", x_visitor_ip_secret="wrong-é") == "10.0.0.1"
