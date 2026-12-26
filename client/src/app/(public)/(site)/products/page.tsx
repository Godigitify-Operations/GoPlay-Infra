import type { Metadata } from "next";
import { Suspense } from "react";

import { ProductsCatalogView } from "@/components/products/catalog-view";
import { ProductsFaq } from "@/components/products/faq";
import { ProductsHero } from "@/components/products/hero";
import { TrustStrip } from "@/components/products/trust-strip";
import { pageTitles } from "@/content/en/pages";
import { buildProductFaqJsonLd } from "@/content/faq-products";

export const metadata: Metadata = { title: pageTitles.products };

export default function ProductsPage() {
  const faqJsonLd = buildProductFaqJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <ProductsHero />
      <Suspense fallback={null}>
        <ProductsCatalogView />
      </Suspense>
      <TrustStrip />
      <ProductsFaq />
    </>
  );
}
