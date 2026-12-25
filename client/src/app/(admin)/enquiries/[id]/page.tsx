import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { adminCopy } from "@/content/en/admin";
import { EnquiriesSkeleton } from "@/features/admin-enquiries/components/enquiries-skeleton";
import { EnquiryDetailView } from "@/features/admin-enquiries/components/enquiry-detail-view";
import { getAdminEnquiryById } from "@/features/admin-enquiries/queries";

interface AdminEnquiryDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: AdminEnquiryDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const enquiry = await getAdminEnquiryById(id);

  if (!enquiry) {
    return {
      title: `${adminCopy.enquiries.detail.notFoundTitle} | ${adminCopy.brand.name} ${adminCopy.brand.panelLabel}`,
    };
  }

  return {
    title: `${enquiry.enquiryNo} | ${adminCopy.enquiries.title} | ${adminCopy.brand.name}`,
  };
}

async function EnquiryDetailLoader({
  params,
}: AdminEnquiryDetailPageProps) {
  const { id } = await params;
  const enquiry = await getAdminEnquiryById(id);

  if (!enquiry) {
    notFound();
  }

  return <EnquiryDetailView enquiry={enquiry} />;
}

export default function AdminEnquiryDetailPage({
  params,
}: AdminEnquiryDetailPageProps) {
  return (
    <Suspense fallback={<EnquiriesSkeleton />}>
      <EnquiryDetailLoader params={params} />
    </Suspense>
  );
}
