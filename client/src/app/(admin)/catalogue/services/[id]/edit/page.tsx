import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { adminCopy } from "@/content/en/admin";
import { ServiceDetailView } from "@/features/admin-services/components/service-detail-view";
import { ServicesSkeleton } from "@/features/admin-services/components/services-skeleton";
import {
  getAdminServiceById,
  SERVICE_GROUPS,
} from "@/features/admin-services/queries";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const service = await getAdminServiceById(id);
  const title = service?.name ?? adminCopy.services.title;
  return {
    title: `${title} | ${adminCopy.services.title} | ${adminCopy.brand.name}`,
  };
}

async function ServiceEditContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const service = await getAdminServiceById(id);

  if (!service) {
    notFound();
  }

  return (
    <ServiceDetailView
      mode="edit"
      service={service}
      groups={SERVICE_GROUPS}
    />
  );
}

export default function AdminCatalogueServiceEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<ServicesSkeleton />}>
      <ServiceEditContent params={params} />
    </Suspense>
  );
}
