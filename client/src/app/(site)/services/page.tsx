import type { Metadata } from "next";
import { Suspense } from "react";

import { OurProcess } from "@/components/sections/why-us";
import { CardGrid, CardGridSkeleton, ServiceCard } from "@/components/sections/cards";
import { CtaBand } from "@/components/sections/cta-band";
import { PageHero } from "@/components/sections/page-hero";
import { Section } from "@/components/layout/section";
import { getServices } from "@/lib/api/public";

export const metadata: Metadata = {
  title: "Services",
  // TODO(content): services hub description from the CRD.
  description:
    "We design, supply and install sports surfaces, play equipment, courts and furniture.",
  alternates: { canonical: "/services" },
};

async function Groups() {
  const groups = await getServices();
  return groups.map((group, i) => (
    <Section
      key={group.value}
      id={group.value}
      tone={i % 2 ? "paper" : "white"}
      className="scroll-mt-20"
    >
      <h2 className="mb-8 text-2xl font-bold tracking-tight text-ink">{group.label}</h2>
      <CardGrid cols={4}>
        {group.items.map((s) => (
          <ServiceCard key={s.slug} item={s} />
        ))}
      </CardGrid>
    </Section>
  ));
}

export default function ServicesPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Services" }]}
        eyebrow="Services"
        title="From site survey to handover"
        intro="We design, supply and install sports surfaces, play equipment, courts and furniture."
      />
      <Suspense
        fallback={
          <Section>
            <CardGridSkeleton count={8} />
          </Section>
        }
      >
        <Groups />
      </Suspense>
      <Section tone="paper">
        <OurProcess />
      </Section>
      <CtaBand />
    </>
  );
}
