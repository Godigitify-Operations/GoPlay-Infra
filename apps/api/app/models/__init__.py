"""Importing this package registers every table on Base.metadata (Alembic needs that)."""

from app.models.access import AdminSession, Role, User
from app.models.catalogue import Category, Industry, Product, Project, Service
from app.models.content import AuditLog, Faq, Page, Redirect
from app.models.customer import Address, Customer, CustomerSession, VerificationToken
from app.models.enquiry import Enquiry, EnquiryNote
from app.models.media import Media, SeoMeta
from app.models.shop import (
    Cart,
    CartItem,
    Order,
    OrderItem,
    OrderStatusHistory,
    Payment,
    PaymentEvent,
    Refund,
    ShopCategory,
    ShopProduct,
    ShopProductVariant,
)
from app.models.system import EmailOutbox, Job, RateLimitBucket

__all__ = [
    "Address",
    "AdminSession",
    "AuditLog",
    "Cart",
    "CartItem",
    "Category",
    "Customer",
    "CustomerSession",
    "EmailOutbox",
    "Enquiry",
    "EnquiryNote",
    "Faq",
    "Industry",
    "Job",
    "Media",
    "Order",
    "OrderItem",
    "OrderStatusHistory",
    "Page",
    "Payment",
    "PaymentEvent",
    "Product",
    "Project",
    "RateLimitBucket",
    "Redirect",
    "Refund",
    "Role",
    "SeoMeta",
    "Service",
    "ShopCategory",
    "ShopProduct",
    "ShopProductVariant",
    "User",
    "VerificationToken",
]
