import type { Metadata } from "next";

import { adminCopy } from "@/content/en/admin";
import { SettingsView } from "@/features/admin-settings/components/settings-view";
import { getAdminSettings } from "@/features/admin-settings/queries";

export const metadata: Metadata = {
  title: `${adminCopy.settings.title} | ${adminCopy.brand.name} ${adminCopy.brand.panelLabel}`,
};

export default async function AdminSettingsPage() {
  const settings = await getAdminSettings();

  return <SettingsView initialSettings={settings} />;
}
