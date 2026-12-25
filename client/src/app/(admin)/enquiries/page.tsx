import type { Metadata } from "next";

import { adminCopy } from "@/content/en/admin";
import { EnquiriesView } from "@/features/admin-enquiries/components/enquiries-view";
import {
  computeEnquiriesSummary,
  getAdminEnquiries,
} from "@/features/admin-enquiries/queries";

export const metadata: Metadata = {
  title: `${adminCopy.enquiries.title} | ${adminCopy.brand.name} ${adminCopy.brand.panelLabel}`,
};

export default async function AdminEnquiriesPage() {
  const enquiries = await getAdminEnquiries();
  const summary = computeEnquiriesSummary(enquiries);

  return <EnquiriesView enquiries={enquiries} summary={summary} />;
}
