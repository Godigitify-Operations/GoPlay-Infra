"""Admin and public shapes for company content: site settings and the site lists
(home sports, testimonials, client logos, certifications, leaders, milestones,
industry packages)."""

from datetime import datetime
from decimal import Decimal
from typing import Annotated

from pydantic import AfterValidator, BaseModel, Field, StringConstraints

from app.models.enums import ContentStatus
from app.schemas.common import ApiModel, BlankToNone, MediaOut, Name, OptionalText
from app.schemas.public import PublicFile, PublicMedia, PublicTestimonial

SortOrder = Annotated[int, Field(ge=0, le=100_000)]
Ids = Annotated[list[int], Field(max_length=100)]


Short120 = Annotated[Annotated[str, StringConstraints(max_length=120)] | None, BlankToNone]
Short200 = Annotated[Annotated[str, StringConstraints(max_length=200)] | None, BlankToNone]
Email = Annotated[Annotated[str, StringConstraints(max_length=254)] | None, BlankToNone]


def _https(value: str | None) -> str | None:
    if value is not None and not value.startswith("https://"):
        raise ValueError("Use a full link starting with https://")
    return value


Url = Annotated[
    Annotated[str, StringConstraints(max_length=2000)] | None,
    BlankToNone,
    AfterValidator(_https),
]
# Digits only, with the country code: 919812345678.
WhatsApp = Annotated[
    Annotated[str, StringConstraints(max_length=15, pattern=r"^[1-9][0-9]{9,14}$")] | None,
    BlankToNone,
]
Phone = Annotated[
    Annotated[str, StringConstraints(max_length=20, pattern=r"^[0-9+\-() ]{7,20}$")] | None,
    BlankToNone,
]
Gstin = Annotated[
    Annotated[
        str,
        StringConstraints(
            max_length=15, pattern=r"^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$"
        ),
    ]
    | None,
    BlankToNone,
]


# --- Site settings -----------------------------------------------------------


class SiteSettingsIn(BaseModel):
    """The whole settings form (PUT): every field is sent."""

    logo_id: int | None = None
    logo_dark_id: int | None = None
    phone: Phone = None
    whatsapp: WhatsApp = None
    email: Email = None
    address: OptionalText = None
    hours: Short200 = None
    map_url: Url = None
    gstin: Gstin = None
    facebook_url: Url = None
    instagram_url: Url = None
    linkedin_url: Url = None
    youtube_url: Url = None
    x_url: Url = None
    year_established: Annotated[int | None, Field(ge=1950, le=2100)] = None
    projects_completed: Annotated[int | None, Field(ge=0, le=1_000_000)] = None
    states_covered: Annotated[int | None, Field(ge=0, le=36)] = None
    google_rating: Annotated[Decimal | None, Field(ge=1, le=5, decimal_places=1)] = None
    google_review_count: Annotated[int | None, Field(ge=0, le=10_000_000)] = None
    google_reviews_url: Url = None
    free_site_visit_cities: OptionalText = None
    response_time: Short200 = None
    warranty: OptionalText = None
    home_hero_image_id: int | None = None
    about_hero_image_id: int | None = None
    about_intro: OptionalText = None
    vision: OptionalText = None
    mission: OptionalText = None
    team_photo_ids: Ids = []
    office_photo_ids: Ids = []


class SiteSettingsOut(ApiModel):
    logo: MediaOut | None
    logo_dark: MediaOut | None
    phone: str | None
    whatsapp: str | None
    email: str | None
    address: str | None
    hours: str | None
    map_url: str | None
    gstin: str | None
    facebook_url: str | None
    instagram_url: str | None
    linkedin_url: str | None
    youtube_url: str | None
    x_url: str | None
    year_established: int | None
    projects_completed: int | None
    states_covered: int | None
    google_rating: Decimal | None
    google_review_count: int | None
    google_reviews_url: str | None
    free_site_visit_cities: str | None
    response_time: str | None
    warranty: str | None
    home_hero_image: MediaOut | None
    about_hero_image: MediaOut | None
    about_intro: str | None
    vision: str | None
    mission: str | None
    team_photos: list[MediaOut] = []
    office_photos: list[MediaOut] = []
    updated_at: datetime


# --- Site lists (admin) ------------------------------------------------------


class _ListIn(BaseModel):
    status: ContentStatus = ContentStatus.DRAFT
    sort_order: SortOrder = 0


class _ListOut(ApiModel):
    id: int
    status: ContentStatus
    sort_order: int
    created_at: datetime
    updated_at: datetime


class HomeSportIn(_ListIn):
    name: Name
    category_id: int | None = None
    image_id: int | None = None


class HomeSportOut(_ListOut):
    name: str
    category_id: int | None
    image: MediaOut | None


class TestimonialIn(_ListIn):
    name: Name
    role: Short120 = None
    organisation: Short200 = None
    quote: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=2000)]
    rating: Annotated[int | None, Field(ge=1, le=5)] = None
    photo_id: int | None = None
    project_id: int | None = None
    industry_id: int | None = None
    show_on_home: bool = False


class TestimonialOut(_ListOut):
    name: str
    role: str | None
    organisation: str | None
    quote: str
    rating: int | None
    photo: MediaOut | None
    project_id: int | None
    industry_id: int | None
    show_on_home: bool


class ClientLogoIn(_ListIn):
    name: Name
    logo_id: int | None = None
    website_url: Url = None


class ClientLogoOut(_ListOut):
    name: str
    logo: MediaOut | None
    website_url: str | None


class CertificationIn(_ListIn):
    name: Name
    issuer: Short200 = None
    summary: OptionalText = None
    image_id: int | None = None
    document_id: int | None = None


class CertificationOut(_ListOut):
    name: str
    issuer: str | None
    summary: str | None
    image: MediaOut | None
    document: MediaOut | None


class LeaderIn(_ListIn):
    name: Name
    role: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=120)]
    bio: OptionalText = None
    photo_id: int | None = None
    linkedin_url: Url = None


class LeaderOut(_ListOut):
    name: str
    role: str
    bio: str | None
    photo: MediaOut | None
    linkedin_url: str | None


class MilestoneIn(_ListIn):
    year: Annotated[int, Field(ge=1950, le=2100)]
    title: Name
    text: OptionalText = None
    image_id: int | None = None


class MilestoneOut(_ListOut):
    year: int
    title: str
    text: str | None
    image: MediaOut | None


PackageItem = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]


class IndustryPackageIn(_ListIn):
    industry_id: int
    name: Name
    summary: OptionalText = None
    items: Annotated[list[PackageItem], Field(max_length=30)] = []
    image_id: int | None = None


class IndustryPackageOut(_ListOut):
    industry_id: int
    name: str
    summary: str | None
    items: list[str]
    image: MediaOut | None


# --- Public ------------------------------------------------------------------


class PublicSocial(BaseModel):
    platform: str  # facebook, instagram, linkedin, youtube, x
    url: str


class PublicSite(BaseModel):
    """Header, footer, contact details and stats: used on every page."""

    logo: PublicMedia | None
    logo_dark: PublicMedia | None
    phone: str | None
    whatsapp: str | None
    email: str | None
    address: str | None
    hours: str | None
    map_url: str | None
    gstin: str | None
    social: list[PublicSocial]
    year_established: int | None
    years_experience: int | None
    projects_completed: int | None
    states_covered: int | None
    sports_categories: int
    google_rating: Decimal | None
    google_review_count: int | None
    google_reviews_url: str | None
    free_site_visit_cities: str | None
    response_time: str | None
    warranty: str | None


class PublicHomeSport(BaseModel):
    name: str
    category_slug: str | None
    image: PublicMedia | None


class PublicClientLogo(BaseModel):
    name: str
    logo: PublicMedia | None
    website_url: str | None


class PublicCertification(BaseModel):
    name: str
    issuer: str | None
    summary: str | None
    image: PublicMedia | None
    document: PublicFile | None


class PublicLeader(BaseModel):
    name: str
    role: str
    bio: str | None
    photo: PublicMedia | None
    linkedin_url: str | None


class PublicMilestone(BaseModel):
    year: int
    title: str
    text: str | None
    image: PublicMedia | None


class HomeSections(BaseModel):
    hero_image: PublicMedia | None
    sports: list[PublicHomeSport]
    testimonials: list[PublicTestimonial]
    clients: list[PublicClientLogo]
    certifications: list[PublicCertification]


class AboutOut(BaseModel):
    hero_image: PublicMedia | None
    intro: str | None
    vision: str | None
    mission: str | None
    leaders: list[PublicLeader]
    milestones: list[PublicMilestone]
    certifications: list[PublicCertification]
    team_photos: list[PublicMedia]
    office_photos: list[PublicMedia]
