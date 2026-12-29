import type { Metadata } from "next";

import { adminCopy } from "@/content/en/admin";
import { ProjectsView } from "@/features/admin-projects/components/projects-view";
import {
  getAdminProjects,
  PROJECT_SEGMENTS,
} from "@/features/admin-projects/queries";

export const metadata: Metadata = {
  title: `${adminCopy.projects.title} | ${adminCopy.brand.name} ${adminCopy.brand.panelLabel}`,
};

export default async function AdminCatalogueProjectsPage() {
  const projects = await getAdminProjects();

  return <ProjectsView initialProjects={projects} segments={PROJECT_SEGMENTS} />;
}
