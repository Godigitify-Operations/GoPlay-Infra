/**
 * Company details shown in the header, footer and contact page.
 * TODO(content): real phone, email, address and hours from the client (CRD).
 */
export const SITE = {
  name: "GoPlay Infra",
  tagline:
    "Playgrounds, sports infrastructure, fitness and furniture, from design to installation.",
  phone: "TODO(content): phone",
  phoneHref: null as string | null, // e.g. "tel:+919999999999"
  email: "TODO(content): email",
  emailHref: null as string | null, // e.g. "mailto:info@goplayinfra.com"
  address: "TODO(content): address",
  hours: "TODO(content): office hours",
} as const;

export const NAV = [
  { href: "/about", label: "About" },
  // "Products & Services" is the mega menu, placed second.
  { href: "/projects", label: "Projects" },
  { href: "/industries", label: "Industries" },
  { href: "/shop", label: "Shop" },
  { href: "/contact", label: "Contact" },
] as const;

export const POLICIES = [
  { href: "/privacy", label: "Privacy policy" },
  { href: "/terms", label: "Terms and conditions" },
  { href: "/shipping-cancellation-returns", label: "Shipping, cancellation and returns" },
] as const;

/** Quote form link, pre-filled with what the visitor was looking at. */
export function quoteHref(about?: { product?: string; service?: string; interest?: string }) {
  const params = new URLSearchParams();
  if (about?.product) params.set("product", about.product);
  if (about?.service) params.set("service", about.service);
  if (about?.interest) params.set("interest", about.interest);
  const query = params.toString();
  return query ? `/quote?${query}` : "/quote";
}
