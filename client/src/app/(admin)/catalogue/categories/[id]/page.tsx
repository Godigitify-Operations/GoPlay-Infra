import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { adminCopy } from "@/content/en/admin";
import { CategoriesSkeleton } from "@/features/admin-categories/components/categories-skeleton";
import { CategoryOverviewView } from "@/features/admin-categories/components/category-overview-view";
import { getAdminCategoryById } from "@/features/admin-categories/queries";
import { getAdminProducts } from "@/features/admin-products/queries";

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

async function CategoryDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [category, products] = await Promise.all([
    getAdminCategoryById(id),
    getAdminProducts(),
  ]);

  if (!category) {
    notFound();
  }

  return <CategoryOverviewView category={category} products={products} />;
}

export default function AdminCatalogueCategoryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<CategoriesSkeleton />}>
      <CategoryDetailContent params={params} />
    </Suspense>
  );
}
