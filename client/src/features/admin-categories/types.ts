export type CategoryStatus = "published" | "hidden";

export interface AdminCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  productCount: number;
  status: CategoryStatus;
  sortOrder: number;
  updatedAt: string;
}

export interface CategoriesSummary {
  total: number;
  publishedCount: number;
  hiddenCount: number;
  assignedProductsCount: number;
}
