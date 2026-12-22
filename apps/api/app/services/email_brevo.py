"""Send one email through Brevo's transactional API.

Without BREVO_API_KEY (local development) the email is written to the log
instead, so the whole flow can be tried without sending anything.
"""

import logging

import httpx2

from app.core.config import get_settings
from app.services.email_templates import RenderedEmail

SEND_URL = "https://api.brevo.com/v3/smtp/email"
log = logging.getLogger(__name__)


class EmailSendError(RuntimeError):
    pass


async def send(to: str, email: RenderedEmail, reply_to: str | None = None) -> str:
    """Returns Brevo's message id ("logged" when no key is set)."""
    settings = get_settings()
    if settings.brevo_api_key is None:
        log.info(
            "EMAIL (not sent, no BREVO_API_KEY) to=%s subject=%s\n%s", to, email.subject, email.text
        )
        return "logged"
    body: dict[str, object] = {
        "sender": {"email": settings.email_from, "name": settings.email_from_name},
        "to": [{"email": to}],
        "subject": email.subject,
        "htmlContent": email.html,
        "textContent": email.text,
    }
    if reply_to:
        body["replyTo"] = {"email": reply_to}
    try:
        async with httpx2.AsyncClient(timeout=20) as client:
            response = await client.post(
                SEND_URL,
                headers={
                    "api-key": settings.brevo_api_key.get_secret_value(),
                    "accept": "application/json",
                },
                json=body,
            )
    except httpx2.HTTPError as exc:
        raise EmailSendError(f"Brevo unreachable: {exc}") from exc
    if response.status_code >= 300:
        raise EmailSendError(f"Brevo {response.status_code}: {response.text[:300]}")
    return str(response.json().get("messageId", ""))
