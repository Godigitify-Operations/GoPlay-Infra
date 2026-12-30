export type SearchFilterType =
  | "all"
  | "product"
  | "service"
  | "shop"
  | "project";

export type SearchProductServiceItem = {
  type: "product" | "service";
  title: string;
  subtitle: string;
  href: string;
  image: string;
};

export type SearchShopItem = {
  title: string;
  subtitle?: string;
  price: number; // integer paise
  href: string;
  image: string;
};

export type SearchProjectItem = {
  title: string;
  subtitle: string;
  href: string;
  image: string;
};

export type SearchResponse = {
  q: string;
  suggestions: string[];
  groups: {
    productsServices: SearchProductServiceItem[];
    shop: SearchShopItem[];
    projects: SearchProjectItem[];
  };
  total: number;
};

export type NavbarLatestOrder = {
  id: string;
  total: number; // integer paise
  statusLabel: string;
};

export type NavbarUserSession = {
  firstName: string;
  email?: string;
  initials?: string;
  inProgressCount?: number;
  latestOrder?: NavbarLatestOrder | null;
} | null;
