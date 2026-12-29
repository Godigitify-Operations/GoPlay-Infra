import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductDetailView } from "@/features/shop/components/catalogue/product-detail-view";
import {
  getAllShopProductParams,
  getShopProductDetail,
} from "@/features/shop/queries";

export function generateStaticParams() {
  return getAllShopProductParams();
}

export async function generateMetadata({
  params,
}: PageProps<"/shop/[category]/[item]">): Promise<Metadata> {
  const { category, item } = await params;
  const detail = await getShopProductDetail(category, item);
  if (!detail) return { title: "Product not found" };
  return {
    title: `${detail.product.name} — GoPlay Shop`,
    description: detail.shortDescription,
  };
}

export default async function ShopItemPage({
  params,
}: PageProps<"/shop/[category]/[item]">) {
  const { category, item } = await params;
  const detail = await getShopProductDetail(category, item);
  if (!detail) notFound();

  const { product, sku } = detail;
  const isQuoteOnly = product.purchaseEligibility === "quote";
  const inStock = product.variants
    ? product.variants.some((v) => v.stock > 0)
    : typeof product.stock !== "number" || product.stock > 0;

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku,
    description: detail.shortDescription,
    image: detail.colourOptions[0]?.images[0]?.src ?? product.images[0],
  };

  if (!isQuoteOnly && product.price > 0) {
    jsonLd.offers = {
      "@type": "Offer",
      priceCurrency: "INR",
      price: (product.price / 100).toFixed(2),
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    };
  }

  // Only include aggregateRating when there is at least 1 approved review.
  if (detail.reviews.length >= 1) {
    const avg =
      detail.reviews.reduce((sum, r) => sum + r.rating, 0) /
      detail.reviews.length;
    jsonLd.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: avg.toFixed(1),
      reviewCount: detail.reviews.length,
    };
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <ProductDetailView detail={detail} />
    </>
  );
}
