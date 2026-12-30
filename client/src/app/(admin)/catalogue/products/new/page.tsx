import type { Metadata } from "next";

import { adminCopy } from "@/content/en/admin";
import { ProductDetailView } from "@/features/admin-products/components/product-detail-view";
import {
  getAdminProductCategories,
  getAdminProducts,
} from "@/features/admin-products/queries";

export const metadata: Metadata = {
  title: `${adminCopy.products.detail.newTitle} | ${adminCopy.products.title} | ${adminCopy.brand.name}`,
};

export default async function AdminCatalogueProductNewPage() {
  const [allProducts, categories] = await Promise.all([
    getAdminProducts(),
    getAdminProductCategories(),
  ]);

  return (
    <ProductDetailView
      mode="create"
      groups={categories}
      allProducts={allProducts}
    />
  );
}
