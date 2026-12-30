import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";

import { BuildSteps } from "@/components/projects/build-steps";
import { NextProject } from "@/components/projects/next-project";
import { ProjectBeforeAfter } from "@/components/projects/project-before-after";
import { ProjectBrief } from "@/components/projects/project-brief";
import { ProjectGallery } from "@/components/projects/project-gallery";
import { ProjectHero } from "@/components/projects/project-hero";
import { routes } from "@/config/routes";
import { site } from "@/config/site";
import { getAllProjectSlugs, getProjectDetail } from "@/lib/api/projects";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const slugs = await getAllProjectSlugs();
  return slugs.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const res = await getProjectDetail(slug);
  if (res.kind !== "ok") {
    return { title: "Project not found" };
  }
  const { project } = res.data;
  const canonical = `${site.url}${routes.public.project(project.slug)}`;
  return {
    title: project.seoTitle,
    description: project.seoDescription,
    alternates: { canonical },
    openGraph: {
      title: `${project.seoTitle} | GoPlay Infra`,
      description: project.seoDescription,
      url: canonical,
      type: "website",
      images: [{ url: project.cover }],
    },
  };
}

async function ProjectDetailContent({ params }: ProjectPageProps) {
  const { slug } = await params;
  const res = await getProjectDetail(slug);

  if (res.kind === "redirect") {
    permanentRedirect(routes.public.project(res.to));
  }
  if (res.kind === "not_found") {
    notFound();
  }

  const { project, brief, steps, photos, photoCount, prev, next, similar, index, total } =
    res.data;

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
      {
        "@type": "ListItem",
        position: 3,
        name: project.name,
        item: `${site.url}${routes.public.project(project.slug)}`,
      },
    ],
  };

  const imageJsonLd = {
    "@context": "https://schema.org",
    "@type": "ImageObject",
    contentUrl: `${site.url}${project.cover}`,
    name: project.name,
    description: project.coverAlt,
    contentLocation: project.state
      ? `${project.city}, ${project.state}`
      : project.city,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(imageJsonLd) }}
      />

      <ProjectHero
        project={project}
        photoCount={photoCount}
        prev={prev}
        next={next}
        index={index}
        total={total}
      />
      <ProjectBrief
        briefSummary={project.briefSummary}
        brief={brief}
        isSample={project.isSample}
      />
      {project.before && (
        <ProjectBeforeAfter
          before={project.before}
          beforeAlt={project.beforeAlt}
          after={project.cover}
          afterAlt={project.coverAlt}
        />
      )}
      <BuildSteps
        steps={steps}
        durationText={project.durationText}
        isSample={project.isSample}
      />
      <ProjectGallery photos={photos} />
      <NextProject
        next={next}
        similar={similar}
        index={index}
        total={total}
      />
    </>
  );
}

export default function ProjectPage(props: ProjectPageProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <ProjectDetailContent {...props} />
    </Suspense>
  );
}
