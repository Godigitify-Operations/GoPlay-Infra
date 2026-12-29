import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { adminCopy } from "@/content/en/admin";
import { CategoriesSkeleton } from "@/features/admin-categories/components/categories-skeleton";
import { CategoryDetailView } from "@/features/admin-categories/components/category-detail-view";
import { getAdminCategoryById } from "@/features/admin-categories/queries";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const category = await getAdminCategoryById(id);
  const title = category?.name ?? adminCopy.categories.title;
  return {
    title: `${title} | ${adminCopy.categories.title} | ${adminCopy.brand.name}`,
  };
}

async function CategoryEditContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const category = await getAdminCategoryById(id);

  if (!category) {
    notFound();
  }

  return <CategoryDetailView mode="edit" category={category} />;
}

export default function AdminCatalogueCategoryEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<CategoriesSkeleton />}>
      <CategoryEditContent params={params} />
    </Suspense>
  );
}
