import type { SiteData } from "@/lib/api/public";

/** Fixed company copy. Contact details, stats and links come from Admin > Settings. */
export const SITE = {
  name: "GoPlay Infra",
  tagline:
    "Playgrounds, sports infrastructure, fitness and furniture, from design to installation.",
} as const;

/** Approved brand foundation text (brand guide); the About page uses it until Admin > Settings has the client's own. */
export const BRAND_FOUNDATION = {
  whoWeAre:
    "GoPlay Infra designs, supplies and installs sports surfaces, playgrounds and play equipment across India.",
  vision: "Every school, society and city in India with a safe, great place to play.",
  mission:
    "Build safe, long-lasting sports and play spaces, with one team from design to handover.",
  tagline: "Build spaces where every game begins.",
  values: ["Safety first", "Built to last", "Play for all", "Trust and care"],
} as const;

type Link = { text: string; href: string };

/** Contact links from the settings, or null when the admin hasn't filled them in yet. */
export function contactLinks(site: SiteData | null | undefined): {
  phone: Link | null;
  email: Link | null;
  whatsapp: Link | null;
} {
  return {
    phone: site?.phone
      ? { text: site.phone, href: `tel:${site.phone.replace(/[^0-9+]/g, "")}` }
      : null,
    email: site?.email ? { text: site.email, href: `mailto:${site.email}` } : null,
    whatsapp: site?.whatsapp
      ? { text: formatWhatsApp(site.whatsapp), href: whatsappHref(site.whatsapp) }
      : null,
  };
}

/** "919876543210" to "+91 98765 43210"; other countries as "+<digits>". */
function formatWhatsApp(number: string): string {
  const india = number.match(/^91(\d{5})(\d{5})$/);
  return india ? `+91 ${india[1]} ${india[2]}` : `+${number}`;
}

export function whatsappHref(number: string, text?: string): string {
  const query = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${number}${query}`;
}

/** YouTube watch, short or share link to a privacy-friendly embed URL, or null. */
export function youtubeEmbed(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    const id =
      u.hostname === "youtu.be"
        ? u.pathname.slice(1)
        : (u.searchParams.get("v") ?? u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1]);
    return id && /^[\w-]{6,20}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  } catch {
    return null;
  }
}

/** Only Google Maps embed links are shown as a map. */
export function mapEmbed(url: string | null | undefined): string | null {
  return url && url.startsWith("https://www.google.com/maps/embed") ? url : null;
}

export const NAV = [
  { href: "/about", label: "About" },
  // "Products & Services" is the mega menu, placed second.
  { href: "/projects", label: "Projects" },
  { href: "/industries", label: "Industries" },
  { href: "/shop", label: "Shop" },
  { href: "/contact", label: "Contact" },
] as const;

/** Dot colours of the product and service groups, in menu order. */
export const GROUP_DOTS = [
  "bg-brand-green",
  "bg-brand-blue",
  "bg-brand-red",
  "bg-brand-yellow",
  "bg-slate-brand",
] as const;

export function groupDot(index: number): string {
  return GROUP_DOTS[index % GROUP_DOTS.length] ?? GROUP_DOTS[0];
}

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
