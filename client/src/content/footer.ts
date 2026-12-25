import { routes } from "@/config/routes";

export type FooterNavLink = {
  label: string;
  href: string;
};

export type FooterColumnData = {
  id: string;
  title: string;
  links: readonly FooterNavLink[];
};

export const footerColumns: readonly FooterColumnData[] = [
  {
    id: "products",
    title: "Products",
    links: [
      { label: "Cricket", href: routes.public.product("cricket") },
      { label: "Football", href: routes.public.product("football") },
      { label: "Basketball", href: routes.public.product("basketball") },
      { label: "Tennis and pickleball", href: routes.public.product("tennis") },
      { label: "Athletics track", href: routes.public.product("athletics") },
      { label: "Playground", href: routes.public.product("kids-play") },
      { label: "All 26 products", href: routes.public.products },
    ],
  },
  {
    id: "services",
    title: "Services",
    links: [
      { label: "Artificial turf", href: routes.public.service("artificial-turf") },
      { label: "PU and acrylic flooring", href: routes.public.service("pu-and-acrylic") },
      { label: "EPDM and rubber flooring", href: routes.public.service("epdm-and-rubber") },
      { label: "Court systems", href: routes.public.service("court-systems") },
      { label: "Sports lighting", href: `${routes.public.services}#courts` },
      { label: "Custom design", href: "/contact?type=site-visit" },
      { label: "All 19 services", href: routes.public.services },
    ],
  },
  {
    id: "company",
    title: "Company",
    links: [
      { label: "About us", href: routes.public.about },
      { label: "Projects", href: routes.public.projects },
      { label: "Who we build for", href: routes.public.industries },
      { label: "Field notes", href: "/guides" },
      { label: "Contact", href: routes.public.contact },
    ],
  },
  {
    id: "shop",
    title: "Shop",
    links: [
      { label: "Team T-shirts", href: routes.public.shopCategory("t-shirts") },
      { label: "Trophies and medals", href: routes.public.shopCategory("trophies") },
      { label: "Wooden toys", href: "/shop?use=toys" },
      { label: "Bulk orders (25+)", href: "/contact?type=bulk-merch" },
      { label: "Sign in / My account", href: routes.public.account },
    ],
  },
  {
    id: "help",
    title: "Help",
    links: [
      { label: "Get a free quote", href: routes.public.quote },
      { label: "FAQ", href: routes.public.faq },
      { label: "Track order", href: routes.public.account },
      { label: "Shipping and returns", href: routes.public.shippingReturns },
      { label: "Privacy policy", href: routes.public.privacy },
      { label: "Terms", href: routes.public.terms },
    ],
  },
];

export const footerCopy = {
  tagline:
    "Sports surfaces, courts, playgrounds and team gear. One team from design to handover, with a free site visit anywhere in India.",
  newsletterTitle: "New projects and guides, once a month.",
  newsletterSub:
    "No spam. We send a confirmation email first, and you can leave any time.",
  newsletterPlaceholder: "you@school.edu.in",
  newsletterCta: "Subscribe",
  newsletterSuccess: "Almost done. Check your inbox to confirm.",
  newsletterError: "That didn't work. Please check the email and try again.",
  officeHeading: "Head office",
  officeFallback: {
    line1: "[Office address line]",
    line2: "[City, State PIN]",
    hours: "Mon to Sat, [10 am to 7 pm]",
    note: "Site visits across India",
    directionsUrl: "/contact",
  },
  tapBallHint: "Tap the ball",
} as const;
