import type { Metadata } from "next";

import { adminCopy } from "@/content/en/admin";
import { ProductDetailView } from "@/features/admin-products/components/product-detail-view";
import {
  getAdminProducts,
  PRODUCT_CATEGORIES,
} from "@/features/admin-products/queries";

export const metadata: Metadata = {
  title: `${adminCopy.products.detail.newTitle} | ${adminCopy.products.title} | ${adminCopy.brand.name}`,
};

export default async function AdminCatalogueProductNewPage() {
  const allProducts = await getAdminProducts();

  return (
    <ProductDetailView
      mode="create"
      groups={PRODUCT_CATEGORIES}
      allProducts={allProducts}
    />
  );
}
