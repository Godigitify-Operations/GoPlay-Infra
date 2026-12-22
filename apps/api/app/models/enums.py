"""Every status and group used in the database. Stored values are snake_case;
`label` gives the text shown on screen."""

from enum import StrEnum


class _Labelled(StrEnum):
    @property
    def label(self) -> str:
        return _LABELS.get(self.value, self.value.replace("_", " ").capitalize())


class ContentStatus(_Labelled):
    DRAFT = "draft"
    PUBLISHED = "published"
    ARCHIVED = "archived"


class ProductGroup(_Labelled):
    """The 5 groups of the Products mega menu."""

    SPORTS_PRODUCTS = "sports_products"
    PLAY_AND_SPACES = "play_and_spaces"
    TRAINING_EQUIPMENT = "training_equipment"
    FLOORING = "flooring"
    MERCHANDISE = "merchandise"


class ServiceGroup(_Labelled):
    """The 5 groups of the Services mega menu."""

    SURFACES_AND_FLOORING = "surfaces_and_flooring"
    PLAY_EQUIPMENT = "play_equipment"
    COURTS_GROUNDS_TRAINING = "courts_grounds_training"
    FITNESS = "fitness"
    FURNITURE = "furniture"


class MediaType(_Labelled):
    IMAGE = "image"
    VIDEO = "video"
    DOCUMENT = "document"
    MODEL_3D = "model_3d"


class EnquiryType(_Labelled):
    QUOTE = "quote"
    CONTACT = "contact"


class EnquiryStatus(_Labelled):
    NEW = "new"
    UNDER_REVIEW = "under_review"
    CONTACTED = "contacted"
    IN_PROGRESS = "in_progress"
    CONVERTED = "converted"
    CLOSED = "closed"
    UNQUALIFIED = "unqualified"


class OrderStatus(_Labelled):
    PENDING_PAYMENT = "pending_payment"
    PAID = "paid"
    PACKED = "packed"
    SHIPPED = "shipped"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"
    REFUNDED = "refunded"


class PaymentStatus(_Labelled):
    CREATED = "created"
    SUCCESS = "success"
    FAILED = "failed"
    REFUNDED = "refunded"


class RefundStatus(_Labelled):
    PENDING = "pending"
    PROCESSED = "processed"
    FAILED = "failed"


class TokenPurpose(_Labelled):
    EMAIL_VERIFY = "email_verify"
    PASSWORD_RESET = "password_reset"  # noqa: S105 (an enum value, not a secret)


class OutboxStatus(_Labelled):
    PENDING = "pending"
    SENT = "sent"
    FAILED = "failed"


class JobStatus(_Labelled):
    QUEUED = "queued"
    RUNNING = "running"
    DONE = "done"
    FAILED = "failed"


_LABELS = {
    "sports_products": "Sports products",
    "play_and_spaces": "Play and spaces",
    "training_equipment": "Training equipment",
    "surfaces_and_flooring": "Sports surfaces and flooring",
    "courts_grounds_training": "Courts, grounds and training",
    "model_3d": "3D model",
}
