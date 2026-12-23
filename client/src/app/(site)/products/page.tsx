import type { Metadata } from "next";
import { Suspense } from "react";

import { CardGrid, CardGridSkeleton, CategoryCard } from "@/components/sections/cards";
import { CtaBand } from "@/components/sections/cta-band";
import { PageHero } from "@/components/sections/page-hero";
import { Section } from "@/components/layout/section";
import { getCategories } from "@/lib/api/public";

export const metadata: Metadata = {
  title: "Products",
  // TODO(content): products hub description from the CRD.
  description: "Turf, courts, flooring, play and training equipment for sports and play spaces.",
  alternates: { canonical: "/products" },
};

async function Groups() {
  const groups = await getCategories();
  return groups.map((group, i) => (
    <Section
      key={group.value}
      id={group.value}
      tone={i % 2 ? "paper" : "white"}
      className="scroll-mt-20"
    >
      <h2 className="mb-8 text-2xl font-bold tracking-tight text-ink">{group.label}</h2>
      <CardGrid cols={4}>
        {group.items.map((c) => (
          <CategoryCard key={c.slug} item={c} />
        ))}
      </CardGrid>
    </Section>
  ));
}

export default function ProductsPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Products" }]}
        eyebrow="Products"
        title="Products for every sport and play space"
        intro="Choose a sport or product type to see what we supply and install."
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
      <CtaBand />
    </>
  );
}
