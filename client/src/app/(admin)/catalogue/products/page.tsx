import type { Metadata } from "next";

import { adminCopy } from "@/content/en/admin";
import { ProductsView } from "@/features/admin-products/components/products-view";
import {
  getAdminProducts,
  PRODUCT_CATEGORIES,
} from "@/features/admin-products/queries";

export const metadata: Metadata = {
  title: `${adminCopy.products.title} | ${adminCopy.brand.name} ${adminCopy.brand.panelLabel}`,
};

export default async function AdminCatalogueProductsPage() {
  const products = await getAdminProducts();

  return <ProductsView initialProducts={products} groups={PRODUCT_CATEGORIES} />;
}
