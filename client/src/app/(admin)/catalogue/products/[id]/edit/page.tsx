import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { adminCopy } from "@/content/en/admin";
import { ProductDetailView } from "@/features/admin-products/components/product-detail-view";
import { ProductsSkeleton } from "@/features/admin-products/components/products-skeleton";
import {
  getAdminProductById,
  getAdminProductCategories,
  getAdminProducts,
} from "@/features/admin-products/queries";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await getAdminProductById(id);
  const title = product?.name ?? adminCopy.products.detail.notFoundTitle;
  return {
    title: `${title} | ${adminCopy.products.title} | ${adminCopy.brand.name}`,
  };
}

async function ProductEditContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, allProducts, categories] = await Promise.all([
    getAdminProductById(id),
    getAdminProducts(),
    getAdminProductCategories(),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <ProductDetailView
      mode="edit"
      product={product}
      groups={categories}
      allProducts={allProducts}
    />
  );
}

export default function AdminCatalogueProductEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<ProductsSkeleton />}>
      <ProductEditContent params={params} />
    </Suspense>
  );
}
