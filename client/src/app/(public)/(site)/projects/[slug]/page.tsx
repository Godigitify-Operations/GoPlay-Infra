import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LinkCardGrid } from "@/components/sections/link-card-grid";
import { PageHero } from "@/components/sections/page-hero";
import { Section } from "@/components/sections/section";
import { routes } from "@/config/routes";
import { projectsCopy } from "@/content/en/pages";
import { QuoteSection } from "@/features/enquiries/components/quote-section";
import { getProject, getProjects } from "@/features/projects/queries";

export async function generateStaticParams() {
  return (await getProjects()).map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const project = await getProject((await params).slug);
  return { title: project?.title };
}

export default async function ProjectPage({
  params,
}: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();
  const projects = (await getProjects()).filter((entry) => entry.slug !== slug);

  return (
    <>
      <PageHero
        title={`${projectsCopy.sample}: ${project.title}`}
        image={project.image}
      />
      <Section title={projectsCopy.factsTitle}>
        <dl className="grid gap-6 sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">{projectsCopy.sector}</dt>
            <dd className="text-lg font-semibold">{project.sector}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">{projectsCopy.location}</dt>
            <dd className="text-lg font-semibold">{project.location}</dd>
          </div>
        </dl>
      </Section>
      <Section muted title={projectsCopy.builtTitle}>
        <ul className="list-disc pl-5 text-lg">
          {project.built.map((entry) => (
            <li key={entry}>{entry}</li>
          ))}
        </ul>
      </Section>
      <Section title={projectsCopy.relatedTitle}>
        <LinkCardGrid
          cards={projects.map((entry) => ({
            href: routes.public.project(entry.slug),
            title: `${projectsCopy.sample}: ${entry.title}`,
            text: entry.sector,
            image: entry.image,
          }))}
        />
      </Section>
      <QuoteSection />
    </>
  );
}
