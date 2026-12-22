"""Public website response shapes: published content only, no internal fields."""

from datetime import datetime
from typing import Annotated, Literal

from pydantic import BaseModel, EmailStr, Field, StringConstraints

from app.schemas.common import ApiModel


class PublicMedia(ApiModel):
    url: str
    alt: str | None
    width: int | None
    height: int | None
    type: str


class PublicFile(ApiModel):
    url: str
    file_name: str | None
    size_bytes: int


class PublicSeo(ApiModel):
    title: str | None
    description: str | None
    og_image: PublicMedia | None = None
    canonical: str | None
    noindex: bool


class LinkItem(BaseModel):
    name: str
    slug: str


class Faq(ApiModel):
    question: str
    answer: str
    topic: str


# --- Menu and cards ----------------------------------------------------------


class MenuItem(BaseModel):
    name: str
    slug: str
    summary: str | None = None


class MenuGroup(BaseModel):
    value: str
    label: str
    items: list[MenuItem]


class MenuOut(BaseModel):
    product_groups: list[MenuGroup]
    service_groups: list[MenuGroup]
    product_count: int
    service_count: int


class CategoryCard(BaseModel):
    name: str
    slug: str
    group: str
    group_label: str
    summary: str | None
    image: PublicMedia | None


class ProductCard(BaseModel):
    name: str
    slug: str
    category_slug: str
    category_name: str
    summary: str | None
    image: PublicMedia | None


class ServiceCard(BaseModel):
    name: str
    slug: str
    group: str
    group_label: str
    summary: str | None
    image: PublicMedia | None


class ProjectCard(BaseModel):
    title: str
    slug: str
    location: str | None
    year: int | None
    industry: str | None
    image: PublicMedia | None


class IndustryCard(BaseModel):
    name: str
    slug: str
    summary: str | None
    image: PublicMedia | None


class CardGroup[T](BaseModel):
    value: str
    label: str
    items: list[T]


# --- Detail pages ------------------------------------------------------------


class PublicTestimonial(BaseModel):
    name: str
    role: str | None
    organisation: str | None
    quote: str
    rating: int | None
    photo: PublicMedia | None


class PublicPackage(BaseModel):
    name: str
    summary: str | None
    items: list[str]
    image: PublicMedia | None


class CategoryPage(CategoryCard):
    catalogue: PublicFile | None
    products: list[ProductCard]
    faqs: list[Faq]
    seo: PublicSeo | None


class PublicSpecRow(BaseModel):
    label: str
    value: str


class ProductPage(BaseModel):
    name: str
    slug: str
    category: LinkItem
    description: str | None
    specs: list[PublicSpecRow]
    variants: list[str]
    datasheet: PublicFile | None
    enquiry_enabled: bool
    gallery: list[PublicMedia]
    services: list[ServiceCard]
    projects: list[ProjectCard]
    related: list[ProductCard]
    seo: PublicSeo | None
    updated_at: datetime


class PublicProcessStep(BaseModel):
    title: str
    text: str = ""


class ServicePage(ServiceCard):
    intro: str | None
    surface_options: list[str]
    process: list[PublicProcessStep]
    gallery: list[PublicMedia]
    applications: list[PublicMedia]
    brochure: PublicFile | None
    video: PublicMedia | None
    video_url: str | None
    products: list[ProductCard]
    projects: list[ProjectCard]
    faqs: list[Faq]
    seo: PublicSeo | None
    updated_at: datetime


class ProjectPage(ProjectCard):
    client_name: str | None  # only when the client agreed to be named
    scope: str | None
    area_sqft: int | None
    duration: str | None
    industry_link: LinkItem | None
    before_image: PublicMedia | None
    gallery: list[PublicMedia]  # the "after" photos
    video: PublicMedia | None
    video_url: str | None
    testimonials: list[PublicTestimonial]
    services: list[ServiceCard]
    sports: list[LinkItem]
    seo: PublicSeo | None
    updated_at: datetime


class ProjectFilters(BaseModel):
    sports: list[LinkItem]
    industries: list[LinkItem]
    locations: list[str]


class ProjectList(BaseModel):
    items: list[ProjectCard]
    total: int
    page: int
    page_size: int
    filters: ProjectFilters


class IndustryPage(IndustryCard):
    needs: str | None
    packages: list[PublicPackage]
    testimonials: list[PublicTestimonial]
    projects: list[ProjectCard]
    seo: PublicSeo | None
    updated_at: datetime


class PageBlock(BaseModel):
    heading: str | None = None
    body: str = ""


class PageOut(BaseModel):
    slug: str
    title: str
    blocks: list[PageBlock]
    seo: PublicSeo | None
    updated_at: datetime


class HomeOut(BaseModel):
    categories: list[CardGroup[CategoryCard]]
    services: list[CardGroup[ServiceCard]]
    featured_projects: list[ProjectCard]
    industries: list[IndustryCard]
    product_count: int
    service_count: int
    project_count: int


class RedirectOut(BaseModel):
    to: str
    code: int


class SitemapEntry(BaseModel):
    path: str
    updated_at: datetime


# --- Enquiry form ------------------------------------------------------------

Text200 = Annotated[str, StringConstraints(strip_whitespace=True, max_length=200)]

# Quote form budget (OQ-005). TODO(client): confirm the ranges.
BudgetRange = Literal["below-5-lakh", "5-15-lakh", "15-50-lakh", "above-50-lakh", "not-sure"]
BUDGET_LABELS: dict[str, str] = {
    "below-5-lakh": "Below ₹5 lakh",
    "5-15-lakh": "₹5 to 15 lakh",
    "15-50-lakh": "₹15 to 50 lakh",
    "above-50-lakh": "Above ₹50 lakh",
    "not-sure": "Not sure yet",
}


class EnquiryIn(BaseModel):
    type: Literal["quote", "contact"] = "quote"
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=120)]
    organisation: Text200 | None = None
    email: EmailStr
    phone: Annotated[
        str | None, StringConstraints(strip_whitespace=True, pattern=r"^[0-9+\-() ]{7,20}$")
    ] = None
    location: Text200 | None = None
    product_slug: str | None = None  # "category/product", pre-filled from the page
    service_slug: str | None = None
    quantity_or_scale: Text200 | None = None
    budget: BudgetRange | None = None
    message: Annotated[str | None, Field(max_length=5000)] = None
    consent: bool
    source_page: Annotated[str | None, Field(max_length=1024)] = None
    utm: Annotated[dict[str, str], Field(max_length=10)] = {}
    captcha_token: Annotated[str | None, Field(max_length=4096)] = None
    # Honeypot: hidden on the form. People leave it empty; bots fill it.
    website: str | None = None


class EnquiryCreated(BaseModel):
    reference: str
