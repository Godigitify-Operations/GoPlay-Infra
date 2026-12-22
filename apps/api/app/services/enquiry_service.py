"""Create an enquiry: reference number, links, and the two emails (queued)."""

from ipaddress import IPv4Address, IPv6Address

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.models import Category, Enquiry, Product, Service
from app.models.enums import ContentStatus, EnquiryType
from app.repositories.numbering import NumberKind, next_number
from app.schemas.public import BUDGET_LABELS, EnquiryIn
from app.services.outbox import queue_email


async def _product(db: AsyncSession, path: str | None) -> Product | None:
    """`path` is "category-slug/product-slug" from the page the form was sent from."""
    if not path or "/" not in path:
        return None
    category_slug, slug = path.split("/", 1)
    return (
        await db.execute(
            select(Product)
            .join(Category, Category.id == Product.category_id)
            .where(
                Category.slug == category_slug,
                Product.slug == slug,
                Product.status == ContentStatus.PUBLISHED,
            )
        )
    ).scalar_one_or_none()


async def _service(db: AsyncSession, slug: str | None) -> Service | None:
    if not slug:
        return None
    return (
        await db.execute(
            select(Service).where(Service.slug == slug, Service.status == ContentStatus.PUBLISHED)
        )
    ).scalar_one_or_none()


async def create_enquiry(
    db: AsyncSession,
    body: EnquiryIn,
    *,
    ip: IPv4Address | IPv6Address | None,
    user_agent: str | None,
) -> Enquiry:
    product = await _product(db, body.product_slug)
    service = await _service(db, body.service_slug)
    enquiry = Enquiry(
        reference=await next_number(db, NumberKind.ENQUIRY),
        type=EnquiryType(body.type),
        name=body.name,
        organisation=body.organisation or None,
        email=str(body.email).lower(),
        phone=body.phone or None,
        location=body.location or None,
        product_id=product.id if product else None,
        service_id=service.id if service else None,
        quantity_or_scale=body.quantity_or_scale or None,
        budget=body.budget,
        message=(body.message or "").strip() or None,
        consent=body.consent,
        source_page=body.source_page,
        utm={k[:40]: v[:200] for k, v in body.utm.items()},
        ip=ip,
        user_agent=user_agent,
    )
    db.add(enquiry)
    await db.flush()

    settings = get_settings()
    about = product.name if product else service.name if service else None
    params = {
        "reference": enquiry.reference,
        "type": enquiry.type.label,
        "name": enquiry.name,
        "organisation": enquiry.organisation,
        "email": enquiry.email,
        "phone": enquiry.phone,
        "location": enquiry.location,
        "about": about,
        "quantity_or_scale": enquiry.quantity_or_scale,
        "budget": BUDGET_LABELS.get(enquiry.budget or ""),
        "message": enquiry.message,
        "source_page": enquiry.source_page,
        "admin_url": f"{settings.site_url}/admin/enquiries/{enquiry.id}",
    }
    for team in settings.team_emails:
        queue_email(
            db, to=team, template="enquiry_team_alert", params=params, reply_to=enquiry.email
        )
    queue_email(
        db,
        to=enquiry.email,
        template="enquiry_confirmation",
        params={"name": enquiry.name, "reference": enquiry.reference, "about": about},
    )
    return enquiry
