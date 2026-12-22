"""POST /api/public/enquiries: the quote and contact forms (no login)."""

from datetime import timedelta

from fastapi import APIRouter, HTTPException, Request, status

from app.core.deps import DbSession
from app.core.request_meta import client_ip, user_agent
from app.schemas.public import EnquiryCreated, EnquiryIn
from app.services import captcha, rate_limit
from app.services.enquiry_service import create_enquiry

router = APIRouter(tags=["public"])

LIMIT_PER_IP = (5, timedelta(minutes=10))
LIMIT_PER_EMAIL = (10, timedelta(days=1))
# What a bot that filled the honeypot gets back: looks like success, saves nothing.
DECOY = EnquiryCreated(reference="GP-ENQ-0000")


@router.post(
    "/enquiries",
    response_model=EnquiryCreated,
    status_code=201,
    operation_id="publicCreateEnquiry",
    responses={400: {}, 422: {}, 429: {}},
)
async def submit(body: EnquiryIn, request: Request, db: DbSession) -> EnquiryCreated:
    if body.website:
        return DECOY
    if not body.consent:
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_CONTENT,
            [
                {
                    "loc": ["body", "consent"],
                    "msg": "Please agree so we can contact you.",
                    "type": "consent",
                }
            ],
        )

    ip = client_ip(request)
    ip_ok = await rate_limit.hit(
        db, f"enquiry:ip:{ip}", limit=LIMIT_PER_IP[0], window=LIMIT_PER_IP[1]
    )
    email_ok = await rate_limit.hit(
        db,
        f"enquiry:email:{str(body.email).lower()}",
        limit=LIMIT_PER_EMAIL[0],
        window=LIMIT_PER_EMAIL[1],
    )
    await db.commit()
    if not (ip_ok and email_ok):
        raise HTTPException(
            status.HTTP_429_TOO_MANY_REQUESTS,
            "Too many enquiries from you just now. Please try again later.",
        )

    if not await captcha.verify(body.captcha_token, str(ip) if ip else None):
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            "Please complete the “I'm not a robot” check and try again.",
        )

    enquiry = await create_enquiry(db, body, ip=ip, user_agent=user_agent(request))
    await db.commit()
    return EnquiryCreated(reference=enquiry.reference)
