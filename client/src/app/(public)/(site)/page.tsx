import type { Metadata } from "next";
import { Suspense } from "react";

import { AcrossIndia } from "@/components/home/across-india";
import { ChooseSport } from "@/components/home/choose-sport";
import { CompareSurfaces } from "@/components/home/compare-surfaces";
import { FieldNotes } from "@/components/home/field-notes";
import { GroundBuild } from "@/components/home/ground-build";
import { HeroSection } from "@/components/home/hero-section";
import { OwnerPanels } from "@/components/home/owner-panels";
import { ProcessPass } from "@/components/home/process-pass";
import { ProductsLineup } from "@/components/home/products-lineup";
import { ProjectsWall } from "@/components/home/projects-wall";
import { QuotePlanner } from "@/components/home/quote-planner";
import { ServicesRows } from "@/components/home/services-rows";
import { ShopTeaser } from "@/components/home/shop-teaser";
import { Testimonials } from "@/components/home/testimonials";
import { TrustStrip } from "@/components/home/trust-strip";
import { WhyGoplay } from "@/components/home/why-goplay";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: { absolute: `${site.name} — From an empty plot to the first match` },
  description: site.description,
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <TrustStrip />
      <AcrossIndia />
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
      <QuotePlanner />
    </>
  );
}
