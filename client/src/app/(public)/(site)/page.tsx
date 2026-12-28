import type { Metadata } from "next";
import { Suspense } from "react";

import { ChooseSport } from "@/components/home/choose-sport";
import { HeroSection } from "@/components/home/hero-section";
import { OwnerPanels } from "@/components/home/owner-panels";
import { ProcessPass } from "@/components/home/process-pass";
import { ProductsLineup } from "@/components/home/products-lineup";
import { ProjectsWall } from "@/components/home/projects-wall";
import { ServicesRows } from "@/components/home/services-rows";
import { ShopTeaser } from "@/components/home/shop-teaser";
import { Testimonials } from "@/components/home/testimonials";
import { TrustStrip } from "@/components/home/trust-strip";
import { WhyGoplay } from "@/components/home/why-goplay";
import { AcrossIndia } from "@/components/shared/across-india/across-india";
import { FaqSection } from "@/components/shared/faq-section";
import { GlobalCta } from "@/components/shared/global-cta/global-cta";
import { site } from "@/config/site";
import { faqHome, getConfirmedFaqSection } from "@/content/faq-home";
import { buildFaqJsonLd } from "@/lib/faq-jsonld";

export const metadata: Metadata = {
  title: { absolute: `${site.name} — From an empty plot to the first match` },
  description: site.description,
};

export default function HomePage() {
  const confirmedFaqHome = getConfirmedFaqSection(faqHome);
  const faqJsonLd = buildFaqJsonLd(confirmedFaqHome.items);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {/* 01. Hero banner */}
      <HeroSection />
      {/* 02. Trust strip + GoPlay across India */}
      <TrustStrip />
      <AcrossIndia number="02" ballStop hideEyebrow />
      {/* 03. Services */}
      <ServicesRows />
      {/* 04. Choose your sport */}
      <Suspense fallback={null}>
        <ChooseSport />
      </Suspense>
      {/* 05. Products lineup */}
      <ProductsLineup />
      {/* 06. Shop teaser */}
      <ShopTeaser />
      {/* 07. Why GoPlay */}
      <WhyGoplay />
      {/* 08. Projects + clients */}
      <ProjectsWall />
      {/* 09. Testimonials */}
      <Testimonials />
      {/* 10. Who we build for */}
      <OwnerPanels />
      {/* 11. How it works (the pass) */}
      <ProcessPass />
      {/* 12. FAQ */}
      <FaqSection
        data={confirmedFaqHome}
        id="faq"
        dataSection="12"
        dataName="FAQ"
        dataTheme="light"
        dataMinute={77}
      />
      {/* 13. Global CTA */}
      <Suspense fallback={null}>
        <GlobalCta startAt="football" isHomeSection />
      </Suspense>
    </>
  );
}
