import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { CardGrid, CardGridSkeleton, EmptyState, ProjectCard } from "@/components/sections/cards";
import { CtaBand } from "@/components/sections/cta-band";
import { PageHero } from "@/components/sections/page-hero";
import { Section } from "@/components/layout/section";
import { ProjectFilters } from "@/components/sections/project-filters";
import { getProjects, type ProjectQuery } from "@/lib/api/public";

export const metadata: Metadata = {
  title: "Projects",
  // TODO(content): projects page description from the CRD.
  description: "Playgrounds, courts, turf and open gyms we have designed and installed.",
  alternates: { canonical: "/projects" },
};

function one(value: string | string[] | undefined): string | undefined {
  const v = Array.isArray(value) ? value[0] : value;
  return v ? v.slice(0, 120) : undefined;
}

async function Results({ searchParams }: Pick<PageProps<"/projects">, "searchParams">) {
  const sp = await searchParams;
  const page = Math.max(1, Math.min(1000, Number(one(sp.page)) || 1));
  const query: ProjectQuery = {
    sport: one(sp.sport),
    industry: one(sp.industry),
    location: one(sp.location),
    page,
  };
  const result = await getProjects(query);
  const pages = Math.max(1, Math.ceil(result.total / result.page_size));
  const pageHref = (n: number) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...query, page: n > 1 ? String(n) : undefined })) {
      if (v) params.set(k, String(v));
    }
    const qs = params.toString();
    return qs ? `/projects?${qs}` : "/projects";
  };

  return (
    <>
      <ProjectFilters filters={result.filters} current={query} />
      {result.items.length > 0 ? (
        <CardGrid>
          {result.items.map((p) => (
            <ProjectCard key={p.slug} item={p} />
          ))}
        </CardGrid>
      ) : (
        <EmptyState>
          {query.sport || query.industry || query.location
            ? "No projects match these filters yet."
            : "Project case studies are being added. TODO(content): projects from the client."}
        </EmptyState>
      )}
      {pages > 1 && (
        <nav aria-label="Pages" className="mt-10 flex justify-center gap-2">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link
              key={n}
              href={pageHref(n)}
              aria-current={n === page ? "page" : undefined}
              className={
                n === page
                  ? "rounded-md bg-brand-blue px-3 py-1.5 text-sm text-white"
                  : "rounded-md border border-line px-3 py-1.5 text-sm text-ink hover:border-brand-blue"
              }
            >
              {n}
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}

export default function ProjectsPage({ searchParams }: PageProps<"/projects">) {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Projects" }]}
        eyebrow="Our projects"
        title="Recent work"
        intro="Playgrounds, courts, turf and open gyms we have designed and installed."
      />
      <Section>
        <Suspense fallback={<CardGridSkeleton />}>
          <Results searchParams={searchParams} />
        </Suspense>
      </Section>
      <CtaBand />
    </>
  );
}
