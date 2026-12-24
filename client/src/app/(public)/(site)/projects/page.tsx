import type { Metadata } from "next";

import { LinkCardGrid } from "@/components/sections/link-card-grid";
import { PageHero } from "@/components/sections/page-hero";
import { Section } from "@/components/sections/section";
import { routes } from "@/config/routes";
import { pageTitles, projectsCopy } from "@/content/en/pages";
import { QuoteSection } from "@/features/enquiries/components/quote-section";
import { getProjects } from "@/features/projects/queries";

export const metadata: Metadata = { title: pageTitles.projects };

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <>
      <PageHero title={pageTitles.projects} text={projectsCopy.text} />
      <Section>
        <LinkCardGrid
          cards={projects.map((project) => ({
            href: routes.public.project(project.slug),
            title: `${projectsCopy.sample}: ${project.title}`,
            text: project.sector,
            image: project.image,
          }))}
        />
      </Section>
      <QuoteSection />
    </>
  );
}
