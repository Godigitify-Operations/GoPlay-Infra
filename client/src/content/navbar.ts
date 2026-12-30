export type NavbarAnnouncement = {
  id: string;
  text: string;
  shortText: string;
  linkLabel: string;
  shortLinkLabel: string;
  href: string;
  startsAt?: string;
  endsAt?: string;
};

export type NavbarLink = {
  id: string;
  label: string;
  href: string;
  isMega?: boolean;
  isNew?: boolean;
};

export type QuickChip = {
  label: string;
  href: string;
  isNew?: boolean;
};

export type ShopJumpTile = {
  label: string;
  href: string;
  tint: string;
  image: string;
  alt: string;
};

export type MobileServiceGroup = {
  label: string;
  href: string;
  dot: string;
};

/** Remove the yellow NEW badge 60 days after shop launch. */
export const navbarConfig = {
  shopIsNew: true,
} as const;

export const announcements: readonly NavbarAnnouncement[] = [
  {
    id: "site-visit",
    text: "Free site visit across India.",
    shortText: "Free site visit across India.",
    linkLabel: "Book a visit",
    shortLinkLabel: "Book",
    href: "/contact",
  },
  {
    id: "shop-launch",
    text: "New: GoPlay Shop for team kits, trophies and furniture.",
    shortText: "New: GoPlay Shop is live.",
    linkLabel: "Shop now",
    shortLinkLabel: "Shop",
    href: "/shop",
  },
  {
    id: "bulk-orders",
    text: "Ordering for a whole school or team? One quote for everything.",
    shortText: "Bulk school or team orders?",
    linkLabel: "Bulk orders",
    shortLinkLabel: "Bulk",
    href: "/shop#bulk",
  },
];

export const navLinks: readonly NavbarLink[] = [
  { id: "about", label: "About", href: "/about" },
  {
    id: "products-services",
    label: "Products & Services",
    href: "/products",
    isMega: true,
  },
  { id: "projects", label: "Projects", href: "/projects" },
  { id: "industries", label: "Industries", href: "/industries" },
  { id: "shop", label: "Shop", href: "/shop", isNew: navbarConfig.shopIsNew },
  { id: "contact", label: "Contact", href: "/contact" },
];

export const searchHints: readonly string[] = [
  "Cricket turf",
  "Team jerseys",
  "Playground slides",
  "Basketball court",
  "Trophies",
];

export const popularSearches: readonly string[] = [
  "Cricket turf",
  "Team jerseys",
  "Playground equipment",
  "Basketball court",
  "Gym flooring",
  "Trophies",
];

export const shopJumpTiles: readonly ShopJumpTile[] = [
  {
    label: "Shop T-shirts",
    href: "/shop/t-shirts",
    tint: "#EEF3FD",
    image: "/images/photos/polo-blue.webp",
    alt: "Team T-shirts",
  },
  {
    label: "Trophies",
    href: "/shop/trophies",
    tint: "#FFF6D6",
    image: "/images/photos/trophy-cup.webp",
    alt: "Trophies and medals",
  },
  {
    label: "Furniture",
    href: "/shop/furniture",
    tint: "#E8F5E3",
    image: "/images/photos/school-desk.webp",
    alt: "School and outdoor furniture",
  },
];

export const quickChips: readonly QuickChip[] = [
  { label: "Products", href: "/products" },
  { label: "Services", href: "/services" },
  { label: "Shop", href: "/shop", isNew: navbarConfig.shopIsNew },
  { label: "Projects", href: "/projects" },
  { label: "Industries", href: "/industries" },
];

export const mobileServiceGroups: readonly MobileServiceGroup[] = [
  {
    label: "Surfaces and flooring",
    href: "/services#surfaces",
    dot: "#1B9800",
  },
  {
    label: "Play equipment",
    href: "/services#play",
    dot: "#0033B8",
  },
  {
    label: "Courts, grounds and training",
    href: "/services#courts",
    dot: "#E6222E",
  },
  {
    label: "Fitness",
    href: "/services#fitness",
    dot: "#D99A00",
  },
  {
    label: "Furniture",
    href: "/services#furniture",
    dot: "#5A4FCF",
  },
];

export const navbarSearchCopy = {
  placeholder: "Search products, services, shop…",
  popularHeading: "POPULAR SEARCHES",
  recentHeading: "RECENT",
  jumpHeading: "JUMP TO THE SHOP",
  productsServicesHeading: "PRODUCTS AND SERVICES",
  shopHeading: "SHOP",
  projectsHeading: "PROJECTS",
  keyboardHint: "↑ ↓ to move · Enter to open",
  errorText: "Search is not working right now. Try again.",
  emptyTip: 'Try "turf", "court" or "jersey"',
  emptyCta: "Ask us instead",
} as const;

export const navbarAccountCopy = {
  welcomeTitle: "Welcome",
  loggedOutLine:
    "Log in to see your shop orders. Quotes and site visits never need an account.",
  mobileLoggedOutLine: "Log in to see orders and addresses",
  loginCta: "Log in",
  newHere: "New here?",
  createAccount: "Create an account",
  myAccountCta: "My account",
  latestOrderHeading: "LATEST ORDER",
  trackLink: "Track",
  myOrders: "My orders",
  asksToLogIn: "asks to log in",
  savedAddresses: "Saved addresses",
  addressesShort: "Addresses",
  profile: "Profile",
  profileSecurity: "Profile and security",
  helpSupport: "Help and support",
  logout: "Log out",
} as const;

/** Route prefixes where the mobile sticky bottom action bar must stay hidden. */
export const mobileBarHiddenPrefixes = [
  "/shop",
  "/cart",
  "/checkout",
  "/account",
  "/login",
  "/register",
  "/verify-email",
  "/forgot-password",
  "/reset-password",
  "/contact",
] as const;
