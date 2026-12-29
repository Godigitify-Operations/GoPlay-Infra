import type { Metadata } from "next";

import { adminCopy } from "@/content/en/admin";
import { ServicesView } from "@/features/admin-services/components/services-view";
import {
  getAdminServices,
  SERVICE_GROUPS,
} from "@/features/admin-services/queries";

export const metadata: Metadata = {
  title: `${adminCopy.services.title} | ${adminCopy.brand.name} ${adminCopy.brand.panelLabel}`,
};

export default async function AdminCatalogueServicesPage() {
  const services = await getAdminServices();

  return <ServicesView initialServices={services} groups={SERVICE_GROUPS} />;
}
