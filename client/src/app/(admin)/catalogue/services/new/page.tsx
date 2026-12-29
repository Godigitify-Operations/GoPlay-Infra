import type { Metadata } from "next";

import { adminCopy } from "@/content/en/admin";
import { ServiceDetailView } from "@/features/admin-services/components/service-detail-view";
import { SERVICE_GROUPS } from "@/features/admin-services/queries";

export const metadata: Metadata = {
  title: `${adminCopy.services.form.createTitle} | ${adminCopy.services.title} | ${adminCopy.brand.name}`,
};

export default function AdminCatalogueServiceNewPage() {
  return <ServiceDetailView mode="create" groups={SERVICE_GROUPS} />;
}
