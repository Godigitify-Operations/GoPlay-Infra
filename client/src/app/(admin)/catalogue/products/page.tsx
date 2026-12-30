import type { Metadata } from "next";

import { adminCopy } from "@/content/en/admin";
import { ProductsView } from "@/features/admin-products/components/products-view";
import {
  getAdminProductCategories,
  getAdminProducts,
} from "@/features/admin-products/queries";

export const metadata: Metadata = {
  title: `${adminCopy.products.title} | ${adminCopy.brand.name} ${adminCopy.brand.panelLabel}`,
};

export default async function AdminCatalogueProductsPage() {
  const [products, categories] = await Promise.all([
    getAdminProducts(),
    getAdminProductCategories(),
  ]);

  return <ProductsView initialProducts={products} groups={categories} />;
}
