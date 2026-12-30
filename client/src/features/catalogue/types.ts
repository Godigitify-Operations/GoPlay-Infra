import type { CatalogueEntry, CatalogueGroup } from "@/lib/catalogue-types";

export type { CatalogueEntry, CatalogueGroup };

export type ProductItem = CatalogueEntry & { points: string[] };
