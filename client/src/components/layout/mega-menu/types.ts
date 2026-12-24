export type MenuLink = {
  label: string;
  href: string;
  image?: string;
  summary?: string;
};

export type MenuGroup = {
  name: string;
  links: MenuLink[];
};

export type MenuPromo = {
  badge?: string;
  title: string;
  subtitle?: string;
  button: string;
  href: string;
  image: string;
};

export type MenuPromos = { products: MenuPromo; services: MenuPromo };
