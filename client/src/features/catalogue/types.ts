export type CatalogueEntry = {
  slug: string;
  name: string;
  summary: string;
  image: string;
};

export type CatalogueGroup = {
  slug: string;
  name: string;
  menuName?: string;
  entries: CatalogueEntry[];
};

export type ProductItem = CatalogueEntry & { points: string[] };
