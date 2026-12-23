import type { Metadata } from "next";
import { Suspense } from "react";

import { CardGridSkeleton, EmptyState } from "@/components/sections/cards";
import { CtaBand } from "@/components/sections/cta-band";
import { MediaImage } from "@/components/sections/media-image";
import { ArrowLink, Section } from "@/components/layout/section";
import { PageHero } from "@/components/sections/page-hero";
import { getIndustries } from "@/lib/api/public";

export const metadata: Metadata = {
  title: "Industries we serve",
  // TODO(content): industries page description from the CRD.
  description: "Schools, sports academies, developers, government bodies and individual buyers.",
  alternates: { canonical: "/industries" },
};

async function List() {
  const industries = await getIndustries();
  if (industries.length === 0) {
    return <EmptyState>TODO(content): industries from the client.</EmptyState>;
  }
  return (
    <div className="space-y-12">
      {industries.map((industry, i) => (
        <article
          key={industry.slug}
          id={industry.slug}
          className="grid items-center gap-8 md:grid-cols-2"
        >
          <MediaImage
            media={industry.image}
            alt={industry.name}
            className={i % 2 ? "aspect-[4/3] md:order-2" : "aspect-[4/3]"}
          />
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-ink">{industry.name}</h2>
            {industry.summary && <p className="mt-3 text-slate-brand">{industry.summary}</p>}
            <div className="mt-5">
              <ArrowLink href={`/industries/${industry.slug}`}>
                More about {industry.name.toLowerCase()}
              </ArrowLink>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function IndustriesPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Industries" }]}
        eyebrow="Industries we serve"
        title="Built for the people who run the space"
      />
      <Section>
        <Suspense fallback={<CardGridSkeleton count={3} />}>
          <List />
        </Suspense>
      </Section>
      <CtaBand />
    </>
  );
}
