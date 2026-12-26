import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { adminCopy } from "@/content/en/admin";
import { ProductOverviewView } from "@/features/admin-products/components/product-overview-view";
import { ProductsSkeleton } from "@/features/admin-products/components/products-skeleton";
import {
  getAdminProductById,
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

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, allProducts] = await Promise.all([
    getAdminProductById(id),
    getAdminProducts(),
  ]);

  if (!product) {
    notFound();
  }

  return <ProductOverviewView product={product} allProducts={allProducts} />;
}

export default function AdminCatalogueProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<ProductsSkeleton />}>
      <ProductDetailContent params={params} />
    </Suspense>
  );
}
