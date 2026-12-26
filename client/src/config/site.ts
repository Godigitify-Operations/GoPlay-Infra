import { routes } from "@/config/routes";

const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
  "https://goplayinfra.com";

export function getSiteUrl(): URL {
  try {
    return new URL(rawSiteUrl);
  } catch {
    return new URL("https://goplayinfra.com");
  }
}

export const site = {
  name: "GoPlay Infra",
  description:
    "Sports and play spaces for schools, clubs, societies and cities. Designed, supplied and installed.",
  url: getSiteUrl().origin,
} as const;

// Central contact config. Replace placeholder values once GoPlay confirms them.
// TODO(content): confirm real phone, WhatsApp, email, head office address, hours, GSTIN and social URLs.
export const siteContact = {
  phone: process.env.NEXT_PUBLIC_SALES_PHONE?.trim() || "+91 98765 43210",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() || "+919876543210",
  email: "team@goplayinfra.com",
  // Set real values below; while null they stay hidden in production builds.
  office: null as null | {
    line1: string;
    line2: string;
    hours: string;
    note: string;
    directionsUrl: string;
  },
  gstin: null as string | null,
  socials: [] as readonly {
    id: "instagram" | "youtube" | "linkedin" | "facebook";
    label: string;
    href: string;
  }[],
} as const;

export const mainNav = [
  { label: "Projects", href: routes.public.projects },
  { label: "Industries", href: routes.public.industries },
  { label: "Shop", href: routes.public.shop },
  { label: "Contact", href: routes.public.contact },
] as const;
