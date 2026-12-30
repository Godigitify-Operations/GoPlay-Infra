import type { Metadata } from "next";
import { Suspense } from "react";

import { IndustryLabel } from "@/components/industries/industry-icon";
import { RevealSection } from "@/components/motion/reveal-section";
import { ProjectsCities } from "@/components/projects/projects-cities";
import { ProjectsFilterBar } from "@/components/projects/projects-filter-bar";
import { ProjectsGrid } from "@/components/projects/projects-grid";
import { ProjectsHero } from "@/components/projects/projects-hero";
import { ProjectsNumbers } from "@/components/projects/projects-numbers";
import { ProjectsSpotlight } from "@/components/projects/projects-spotlight";
import { SportTiles } from "@/components/projects/sport-tiles";
import { routes } from "@/config/routes";
import { site } from "@/config/site";
import { getProjectsHub, getProjectsList } from "@/lib/api/projects";

type ProjectsPageProps = {
  searchParams: Promise<{
    industry?: string;
    sport?: string;
    city?: string;
    q?: string;
    page?: string;
  }>;
};

export async function generateMetadata({
  searchParams,
}: ProjectsPageProps): Promise<Metadata> {
  const sp = await searchParams;
  const hasFilters = Boolean(sp.industry || sp.sport || sp.city || sp.q || sp.page);
  const canonical = `${site.url}${routes.public.projects}`;

  return {
    title: "Projects",
    description:
      "Sports courts, artificial turf grounds, running tracks and play areas built across India by GoPlay Infra.",
    alternates: { canonical },
    ...(hasFilters ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: "Projects | GoPlay Infra",
      description:
        "Sports courts, artificial turf grounds, running tracks and play areas built across India by GoPlay Infra.",
      url: canonical,
      type: "website",
    },
  };
}

async function FilteredProjectsSection({
  searchParams,
}: {
  searchParams: ProjectsPageProps["searchParams"];
}) {
  const sp = await searchParams;
  const pageNum = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);

  const list = await getProjectsList({
    industry: sp.industry || undefined,
    sport: sp.sport || undefined,
    city: sp.city || undefined,
    q: sp.q || undefined,
    page: pageNum,
    per: 9,
  });

  return (
    <div className="mx-auto w-full max-w-[1328px] px-5 pt-8 pb-14 md:px-10 lg:px-14 lg:pt-10 lg:pb-16">
      <ProjectsGrid
        items={list.items}
        total={list.total}
        page={list.page}
        per={list.per}
      />
    </div>
  );
}

export default async function ProjectsPage({ searchParams }: ProjectsPageProps) {
  const hub = await getProjectsHub();

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: site.url },
      {
        "@type": "ListItem",
        position: 2,
        name: "Projects",
        item: `${site.url}${routes.public.projects}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <ProjectsHero
        featured={hub.featured}
        totalPublished={hub.stats.projects}
      />

      <ProjectsNumbers stats={hub.stats} />

      <ProjectsCities cities={hub.cities} />

      <ProjectsSpotlight spotlight={hub.spotlight} />

      <SportTiles tiles={hub.sportTiles} />

      <section id="all-projects" className="scroll-mt-20 bg-white">
        <RevealSection className="pt-12 pb-6 md:pt-16 lg:pt-20">
          <div className="mx-auto w-full max-w-[1328px] px-5 md:px-10 lg:px-14">
            <IndustryLabel>ALL PROJECTS</IndustryLabel>
            <div className="mt-3 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <h2
                data-reveal="heading"
                className="text-[32px] leading-[1.08] font-semibold tracking-[-0.03em] text-goplay-ink lg:text-[44px]"
              >
                Find one
                <br />
                like yours.
              </h2>
              <p
                data-reveal="text"
                className="max-w-[400px] text-[15.5px] leading-[1.6] text-[#5E6E82]"
              >
                <span className="lg:hidden">
                  Pick who it was built for, or filter by sport and city.
                </span>
                <span className="hidden lg:inline">
                  Pick who it was built for, or filter by sport and city.
                  {hub.spotlight
                    ? " Hover a project with a before photo to see the site before we started."
                    : null}
                </span>
              </p>
            </div>
          </div>
        </RevealSection>

        <ProjectsFilterBar filters={hub.filters} />

        <Suspense
          fallback={
            <div className="mx-auto grid w-full max-w-[1328px] grid-cols-1 gap-7 px-5 py-12 sm:grid-cols-2 md:px-10 lg:grid-cols-3 lg:px-14">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-[320px] rounded-[22px] bg-[#F1F5F9]" />
              ))}
            </div>
          }
        >
          <FilteredProjectsSection searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}
