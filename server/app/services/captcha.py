"""Cloudflare Turnstile check for public forms.

Without CAPTCHA_SECRET the check is skipped in local and test, and fails in
staging and production (fail closed), so a missing key never silently turns
spam protection off on the live site.
"""

import logging

import httpx2

from app.core.config import get_settings

VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify"
log = logging.getLogger(__name__)


async def verify(token: str | None, ip: str | None) -> bool:
    settings = get_settings()
    if settings.captcha_secret is None:
        return not settings.captcha_required
    if not token:
        return False
    data = {"secret": settings.captcha_secret.get_secret_value(), "response": token}
    if ip:
        data["remoteip"] = ip
    try:
        async with httpx2.AsyncClient(timeout=8) as client:
            response = await client.post(VERIFY_URL, data=data)
        return bool(response.json().get("success"))
    except (httpx2.HTTPError, ValueError):
        log.exception("Turnstile verification failed")
        return False
