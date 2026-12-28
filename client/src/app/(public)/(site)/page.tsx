import type { Metadata } from "next";
import { Suspense } from "react";

import { AcrossIndia } from "@/components/shared/across-india/across-india";
import { ChooseSport } from "@/components/home/choose-sport";
import { CompareSurfaces } from "@/components/home/compare-surfaces";
import { FieldNotes } from "@/components/home/field-notes";
import { GroundBuild } from "@/components/home/ground-build";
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
      <HeroSection />
      <TrustStrip />
      <AcrossIndia number="02" ballStop hideEyebrow />
      <WhyGoplay />
      <Suspense fallback={null}>
        <ChooseSport />
      </Suspense>
      <ProductsLineup />
      <GroundBuild />
      <ServicesRows />
      <CompareSurfaces />
      <ProjectsWall />
      <OwnerPanels />
      <Testimonials />
      <ProcessPass />
      <ShopTeaser />
      <FieldNotes />
      <FaqSection data={confirmedFaqHome} id="faq" />
      <Suspense fallback={null}>
        <GlobalCta startAt="football" isHomeSection />
      </Suspense>
    </>
  );
}
