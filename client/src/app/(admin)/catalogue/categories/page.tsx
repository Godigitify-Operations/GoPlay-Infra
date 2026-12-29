import type { Metadata } from "next";

import { adminCopy } from "@/content/en/admin";
import { CategoriesView } from "@/features/admin-categories/components/categories-view";
import { getAdminCategories } from "@/features/admin-categories/queries";

export const metadata: Metadata = {
  title: `${adminCopy.categories.title} | ${adminCopy.brand.name} ${adminCopy.brand.panelLabel}`,
};

export default async function AdminCatalogueCategoriesPage() {
  const categories = await getAdminCategories();

  return <CategoriesView initialCategories={categories} />;
}
