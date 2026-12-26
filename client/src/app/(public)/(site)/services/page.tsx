import type { Metadata } from "next";

import { TrustStrip } from "@/components/products/trust-strip";
import { ServicesFaq } from "@/components/services/faq";
import { ServicesHero } from "@/components/services/hero";
import { ServicesCatalogView } from "@/components/services/services-catalog-view";
import { pageTitles } from "@/content/en/pages";
import { buildServiceFaqJsonLd } from "@/content/faq-services";

export const metadata: Metadata = { title: pageTitles.services };

export default function ServicesPage() {
  const faqJsonLd = buildServiceFaqJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <ServicesHero />
      <ServicesCatalogView />
      <TrustStrip />
      <ServicesFaq />
    </>
  );
}
