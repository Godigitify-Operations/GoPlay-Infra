import type { Metadata } from "next";

import { adminCopy } from "@/content/en/admin";
import { ProjectDetailView } from "@/features/admin-projects/components/project-detail-view";
import { PROJECT_SEGMENTS } from "@/features/admin-projects/queries";

export const metadata: Metadata = {
  title: `${adminCopy.projects.form.createTitle} | ${adminCopy.projects.title} | ${adminCopy.brand.name}`,
};

export default async function AdminCatalogueProjectNewPage() {
  return <ProjectDetailView mode="create" segments={PROJECT_SEGMENTS} />;
}
