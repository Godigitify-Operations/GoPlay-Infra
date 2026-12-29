import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { adminCopy } from "@/content/en/admin";
import { ProjectDetailView } from "@/features/admin-projects/components/project-detail-view";
import { ProjectsSkeleton } from "@/features/admin-projects/components/projects-skeleton";
import {
  getAdminProjectById,
  PROJECT_SEGMENTS,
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

async function ProjectEditContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await getAdminProjectById(id);

  if (!project) {
    notFound();
  }

  return (
    <ProjectDetailView
      mode="edit"
      project={project}
      segments={PROJECT_SEGMENTS}
    />
  );
}

export default function AdminCatalogueProjectEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<ProjectsSkeleton />}>
      <ProjectEditContent params={params} />
    </Suspense>
  );
}
