import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ShopItemGrid } from "@/features/shop/components/catalogue/shop-item-grid";
import {
  getShopCategoryPageData,
  shopCategoriesMeta,
} from "@/features/shop/queries";

export function generateStaticParams() {
  return Object.keys(shopCategoriesMeta).map((category) => ({ category }));
}

export async function generateMetadata({
  params,
}: PageProps<"/shop/[category]">): Promise<Metadata> {
  const { category } = await params;
  const data = await getShopCategoryPageData(category);
  if (!data) return { title: "Shop section not found" };
  return {
    title: `${data.meta.title} — GoPlay Shop`,
    description: data.meta.line,
  };
}

export default async function ShopCategoryPage({
  params,
}: PageProps<"/shop/[category]">) {
  const { category } = await params;
  const data = await getShopCategoryPageData(category);
  if (!data) notFound();

  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-white" />}>
      <ShopItemGrid meta={data.meta} allProducts={data.products} />
    </Suspense>
  );
}
