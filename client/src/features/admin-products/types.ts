export type ProductStatus = "published" | "draft" | "hidden";

export interface ProductCategoryInfo {
  slug: string;
  name: string;
  description: string;
}

export interface ProductSpecRow {
  id: string;
  label: string;
  value: string;
}

export interface ProductFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface ProductDatasheet {
  title: string;
  url: string;
}

export interface AdminProduct {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  subCategory: string;
  summary: string;
  image: string;
  status: ProductStatus;
  sortOrder: number;
  featured: boolean;
  specs: ProductSpecRow[];
  datasheet: ProductDatasheet | null;
  faqs: ProductFaqItem[];
  relatedSlugs: string[];
  updatedAt: string;
}

export interface ProductsSummary {
  total: number;
  publishedCount: number;
  hiddenOrDraftCount: number;
  completeSpecsCount: number;
}
