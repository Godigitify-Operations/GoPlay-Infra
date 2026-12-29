import type { Metadata } from "next";

import { adminCopy } from "@/content/en/admin";
import { MediaView } from "@/features/admin-media/components/media-view";
import { getAdminMedia } from "@/features/admin-media/queries";
import { MEDIA_FOLDERS } from "@/features/admin-media/utils";

export const metadata: Metadata = {
  title: `${adminCopy.media.title} | ${adminCopy.brand.name} ${adminCopy.brand.panelLabel}`,
};

export default async function AdminMediaPage() {
  const items = await getAdminMedia();

  return <MediaView initialItems={items} folders={MEDIA_FOLDERS} />;
}
