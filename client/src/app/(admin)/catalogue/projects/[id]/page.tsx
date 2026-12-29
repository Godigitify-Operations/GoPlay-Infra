import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { adminCopy } from "@/content/en/admin";
import { ProjectOverviewView } from "@/features/admin-projects/components/project-overview-view";
import { ProjectsSkeleton } from "@/features/admin-projects/components/projects-skeleton";
import {
  getAdminProjectById,
  getAdminProjects,
} from "@/features/admin-projects/queries";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const project = await getAdminProjectById(id);
  const title = project?.title ?? adminCopy.projects.title;
  return {
    title: `${title} | ${adminCopy.projects.title} | ${adminCopy.brand.name}`,
  };
}

async function ProjectDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [project, allProjects] = await Promise.all([
    getAdminProjectById(id),
    getAdminProjects(),
  ]);

  if (!project) {
    notFound();
  }

  return <ProjectOverviewView project={project} allProjects={allProjects} />;
}

export default function AdminCatalogueProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<ProjectsSkeleton />}>
      <ProjectDetailContent params={params} />
    </Suspense>
  );
}
