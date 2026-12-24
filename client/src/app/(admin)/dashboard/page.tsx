import type { Metadata } from "next";

import { adminCopy } from "@/content/en/admin";
import { DashboardOverview } from "@/features/dashboard/components/dashboard-overview";
import { getDashboardSnapshot } from "@/features/dashboard/queries";

export const metadata: Metadata = {
  title: `${adminCopy.dashboard.title} | ${adminCopy.brand.name} ${adminCopy.brand.panelLabel}`,
};

export default async function AdminDashboardPage() {
  const snapshot = await getDashboardSnapshot();
  return <DashboardOverview data={snapshot} />;
}
