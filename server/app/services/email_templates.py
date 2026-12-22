"""Transactional email texts. Every visitor-supplied value is HTML-escaped."""

from collections.abc import Callable
from dataclasses import dataclass
from html import escape
from typing import Any

# TODO(content): final wording, phone number and signature from the client (CRD).
SIGNATURE = "Team GoPlay Infra"


@dataclass(frozen=True)
class RenderedEmail:
    subject: str
    html: str
    text: str


def _rows(pairs: list[tuple[str, Any]]) -> tuple[str, str]:
    shown = [(k, str(v)) for k, v in pairs if v not in (None, "")]
    html = "".join(
        f'<tr><td style="padding:4px 12px 4px 0;color:#3a5b74">{escape(k)}</td>'
        f'<td style="padding:4px 0">{escape(v).replace(chr(10), "<br>")}</td></tr>'
        for k, v in shown
    )
    text = "\n".join(f"{k}: {v}" for k, v in shown)
    return f'<table style="border-collapse:collapse">{html}</table>', text


def _wrap(title: str, body_html: str) -> str:
    return (
        '<div style="font-family:Inter,Arial,sans-serif;color:#142438;font-size:15px;'
        f'line-height:1.5;max-width:600px"><h2 style="color:#0033b8">{escape(title)}</h2>'
        f"{body_html}</div>"
    )


def enquiry_team_alert(p: dict[str, Any]) -> RenderedEmail:
    table, text = _rows(
        [
            ("Reference", p.get("reference")),
            ("Type", p.get("type")),
            ("Name", p.get("name")),
            ("Organisation", p.get("organisation")),
            ("Email", p.get("email")),
            ("Phone", p.get("phone")),
            ("Location", p.get("location")),
            ("About", p.get("about")),
            ("Quantity or scale", p.get("quantity_or_scale")),
            ("Budget", p.get("budget")),
            ("Message", p.get("message")),
            ("Sent from", p.get("source_page")),
        ]
    )
    title = f"New enquiry {p.get('reference')}"
    link = p.get("admin_url")
    link_html = f'<p><a href="{escape(str(link))}">Open in admin</a></p>' if link else ""
    return RenderedEmail(
        subject=f"{title}: {p.get('name')}" + (f" ({p.get('about')})" if p.get("about") else ""),
        html=_wrap(title, table + link_html),
        text=f"{title}\n\n{text}\n\n{link or ''}".strip(),
    )


def enquiry_confirmation(p: dict[str, Any]) -> RenderedEmail:
    name = str(p.get("name") or "")
    ref = str(p.get("reference") or "")
    about = p.get("about")
    about_line = f" about {about}" if about else ""
    html = (
        f"<p>Hello {escape(name)},</p>"
        f"<p>Thank you for your enquiry{escape(about_line)}. Your reference number is "
        f"<strong>{escape(ref)}</strong>.</p>"
        "<p>Our team will get back to you soon. Please quote this number if you contact us.</p>"
        f"<p>{escape(SIGNATURE)}</p>"
    )
    text = (
        f"Hello {name},\n\nThank you for your enquiry{about_line}. Your reference number is "
        f"{ref}.\n\nOur team will get back to you soon. Please quote this number if you "
        f"contact us.\n\n{SIGNATURE}"
    )
    return RenderedEmail(
        subject=f"We received your enquiry ({ref})", html=_wrap("Thank you", html), text=text
    )


TEMPLATES: dict[str, Callable[[dict[str, Any]], RenderedEmail]] = {
    "enquiry_team_alert": enquiry_team_alert,
    "enquiry_confirmation": enquiry_confirmation,
}


def render(template: str, params: dict[str, Any]) -> RenderedEmail:
    return TEMPLATES[template](params)
