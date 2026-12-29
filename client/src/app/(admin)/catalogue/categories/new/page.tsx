import type { Metadata } from "next";

import { adminCopy } from "@/content/en/admin";
import { CategoryDetailView } from "@/features/admin-categories/components/category-detail-view";

export const metadata: Metadata = {
  title: `${adminCopy.categories.form.createTitle} | ${adminCopy.categories.title} | ${adminCopy.brand.name}`,
};

export default function AdminCatalogueCategoryNewPage() {
  return <CategoryDetailView mode="create" />;
}
