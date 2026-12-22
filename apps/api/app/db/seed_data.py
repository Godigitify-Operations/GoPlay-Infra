"""Starting data from the information architecture (Products & Services menu v4).

Names, groups and order match the mega menu. Summaries and images are client
content and are added from /admin later.
"""

from typing import NamedTuple

from app.models.enums import ProductGroup as PG  # noqa: N817 (keeps the table readable)
from app.models.enums import ServiceGroup as SG  # noqa: N817


class CategorySeed(NamedTuple):
    name: str
    slug: str
    group: PG


class ServiceSeed(NamedTuple):
    name: str
    slug: str
    group: SG


class RoleSeed(NamedTuple):
    slug: str
    name: str
    permissions: list[str]


# The 26 product categories (quote only).
CATEGORIES: list[CategorySeed] = [
    CategorySeed("Cricket", "cricket", PG.SPORTS_PRODUCTS),
    CategorySeed("Football", "football", PG.SPORTS_PRODUCTS),
    CategorySeed("Badminton", "badminton", PG.SPORTS_PRODUCTS),
    CategorySeed("Basketball", "basketball", PG.SPORTS_PRODUCTS),
    CategorySeed("Tennis", "tennis", PG.SPORTS_PRODUCTS),
    CategorySeed("Multi Sports", "multi-sports", PG.SPORTS_PRODUCTS),
    CategorySeed("Hockey", "hockey", PG.SPORTS_PRODUCTS),
    CategorySeed("Volleyball", "volleyball", PG.SPORTS_PRODUCTS),
    CategorySeed("Athletics", "athletics", PG.SPORTS_PRODUCTS),
    CategorySeed("Golf", "golf", PG.SPORTS_PRODUCTS),
    CategorySeed("Skating", "skating", PG.SPORTS_PRODUCTS),
    CategorySeed("Kid's Play", "kids-play", PG.SPORTS_PRODUCTS),
    CategorySeed("Kabaddi", "kabaddi", PG.SPORTS_PRODUCTS),
    CategorySeed("Boxing", "boxing", PG.SPORTS_PRODUCTS),
    CategorySeed("Gym Mat", "gym-mat", PG.SPORTS_PRODUCTS),
    CategorySeed("Wrestling", "wrestling", PG.SPORTS_PRODUCTS),
    CategorySeed("Swings", "swings", PG.PLAY_AND_SPACES),
    CategorySeed("Furniture", "furniture", PG.PLAY_AND_SPACES),
    CategorySeed("Soft playing area", "soft-playing-area", PG.PLAY_AND_SPACES),
    CategorySeed("Bowling machine", "bowling-machine", PG.TRAINING_EQUIPMENT),
    CategorySeed("Net cage", "net-cage", PG.TRAINING_EQUIPMENT),
    CategorySeed("Nets and pole", "nets-and-pole", PG.TRAINING_EQUIPMENT),
    CategorySeed("Vinyl / Synthetic", "vinyl-synthetic-flooring", PG.FLOORING),
    CategorySeed("Wooden", "wooden-flooring", PG.FLOORING),
    # TODO(client): T-shirts and Trophies are also in the Shop. Confirm they stay here.
    CategorySeed("T-shirts", "t-shirts", PG.MERCHANDISE),
    CategorySeed("Trophies", "trophies", PG.MERCHANDISE),
]

# 18 services. The BRD says 19: the client confirmed 18 for now; a 19th is
# added from /admin when known, so no count is hard-coded anywhere.
SERVICES: list[ServiceSeed] = [
    ServiceSeed("Artificial turf", "artificial-turf", SG.SURFACES_AND_FLOORING),
    ServiceSeed("PU and acrylic flooring", "pu-and-acrylic-flooring", SG.SURFACES_AND_FLOORING),
    ServiceSeed("EPDM and rubber flooring", "epdm-and-rubber-flooring", SG.SURFACES_AND_FLOORING),
    ServiceSeed("Wooden flooring", "wooden-flooring", SG.SURFACES_AND_FLOORING),
    ServiceSeed("Vinyl and synthetic", "vinyl-and-synthetic", SG.SURFACES_AND_FLOORING),
    ServiceSeed("Flex Life tiles", "flex-life-tiles", SG.SURFACES_AND_FLOORING),
    ServiceSeed("Mats", "mats", SG.SURFACES_AND_FLOORING),
    ServiceSeed("Outdoor playground equipment", "outdoor-playground-equipment", SG.PLAY_EQUIPMENT),
    ServiceSeed("HDPE play systems", "hdpe-play-systems", SG.PLAY_EQUIPMENT),
    ServiceSeed("Slides, swings and seesaws", "slides-swings-and-seesaws", SG.PLAY_EQUIPMENT),
    ServiceSeed("Indoor soft play", "indoor-soft-play", SG.PLAY_EQUIPMENT),
    ServiceSeed("Court systems", "court-systems", SG.COURTS_GROUNDS_TRAINING),
    ServiceSeed("Grounds and tracks", "grounds-and-tracks", SG.COURTS_GROUNDS_TRAINING),
    ServiceSeed("Bowling machines", "bowling-machines", SG.COURTS_GROUNDS_TRAINING),
    ServiceSeed("Nets, cages and poles", "nets-cages-and-poles", SG.COURTS_GROUNDS_TRAINING),
    ServiceSeed("Outdoor gym equipment", "outdoor-gym-equipment", SG.FITNESS),
    ServiceSeed("School furniture", "school-furniture", SG.FURNITURE),
    ServiceSeed("Outdoor furniture", "outdoor-furniture", SG.FURNITURE),
]

# Shop categories (buy online, login needed).
SHOP_CATEGORIES: list[tuple[str, str]] = [
    ("T-shirts", "t-shirts"),
    ("Trophies", "trophies"),
    ("Wooden toys", "wooden-toys"),
]

# Admin roles. "*" = every permission. Each admin route checks one permission.
# TODO(client): who manages shop orders, stock and customers? Super admin only
# until the client decides (a Shop role can be added here).
ROLES: list[RoleSeed] = [
    RoleSeed("super_admin", "Super admin", ["*"]),
    RoleSeed(
        "content",
        "Content",
        [
            "pages:write",
            "faqs:write",
            "projects:write",
            "industries:write",
            "media:write",
            "redirects:write",
            "seo:write",
            "site:write",
        ],
    ),
    RoleSeed(
        "catalogue",
        "Catalogue",
        ["categories:write", "products:write", "services:write", "media:write"],
    ),
    RoleSeed("enquiry", "Enquiry", ["enquiries:read", "enquiries:write"]),
]


# Editable text pages. The client supplies the real text; the website shows
# these markers until an admin replaces them (Admin > Pages).
PAGES: list[tuple[str, str]] = [
    ("about", "About GoPlay Infra"),
    ("privacy", "Privacy policy"),
    ("terms", "Terms and conditions"),
    ("shipping-cancellation-returns", "Shipping, cancellation and return policy"),
]
