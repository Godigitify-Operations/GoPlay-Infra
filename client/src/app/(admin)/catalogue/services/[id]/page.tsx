import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { adminCopy } from "@/content/en/admin";
import { ServiceOverviewView } from "@/features/admin-services/components/service-overview-view";
import { ServicesSkeleton } from "@/features/admin-services/components/services-skeleton";
import {
  getAdminServiceById,
  getAdminServices,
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

async function ServiceDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [service, allServices] = await Promise.all([
    getAdminServiceById(id),
    getAdminServices(),
  ]);

  if (!service) {
    notFound();
  }

  return <ServiceOverviewView service={service} allServices={allServices} />;
}

export default function AdminCatalogueServiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<ServicesSkeleton />}>
      <ServiceDetailContent params={params} />
    </Suspense>
  );
}
