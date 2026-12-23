"""Facts about the incoming request: visitor IP and user agent."""

import hmac
from ipaddress import IPv4Address, IPv6Address, ip_address

from fastapi import Request

from app.core.config import get_settings


def _ip_from_client(request: Request) -> str | None:
    """The visitor IP sent by our Next.js server (client/src/proxy.ts). Only believed
    with the shared secret, so it stays safe when the API is on a public host."""
    secret = get_settings().internal_api_secret
    given = request.headers.get("x-visitor-ip-secret")
    if secret is None or given is None:
        return None
    if not hmac.compare_digest(secret.get_secret_value().encode(), given.encode()):
        return None
    return request.headers.get("x-visitor-ip")


def client_ip(request: Request) -> IPv4Address | IPv6Address | None:
    header = get_settings().client_ip_header.lower()
    raw = _ip_from_client(request)
    if raw is None and header:
        value = request.headers.get(header)
        if value:
            # x-forwarded-for: "client, proxy1, proxy2". The right-most entry was
            # added by the nearest proxy (our host); earlier ones can be forged.
            raw = value.split(",")[-1].strip()
    if raw is None and request.client is not None:
        raw = request.client.host
    try:
        return ip_address(raw) if raw else None
    except ValueError:
        return None


def user_agent(request: Request) -> str | None:
    ua = request.headers.get("user-agent")
    return ua[:512] if ua else None
