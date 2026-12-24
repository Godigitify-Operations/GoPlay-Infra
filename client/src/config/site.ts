import { routes } from "@/config/routes";

export const site = {
  name: "GoPlay Infra",
  description:
    "Sports and play spaces for schools, clubs, societies and cities. Designed, supplied and installed.",
} as const;

export const mainNav = [
  { label: "Projects", href: routes.public.projects },
  { label: "Industries", href: routes.public.industries },
  { label: "Shop", href: routes.public.shop },
  { label: "Contact", href: routes.public.contact },
] as const;
