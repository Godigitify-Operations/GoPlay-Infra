import type {
  MediaFolderInfo,
  MediaItem,
  MediaSummary,
} from "@/features/admin-media/types";

export const MEDIA_FOLDERS: MediaFolderInfo[] = [
  { key: "root", label: "General" },
  { key: "catalogue", label: "Catalogue" },
  { key: "home", label: "Home" },
  { key: "products", label: "Products" },
  { key: "services", label: "Services" },
  { key: "shop", label: "Shop" },
];

export function computeMediaSummary(items: MediaItem[]): MediaSummary {
  let photosCount = 0;
  let vectorsCount = 0;
  let totalBytes = 0;

  for (const item of items) {
    if (item.kind === "photo") photosCount += 1;
    else vectorsCount += 1;
    totalBytes += item.sizeBytes;
  }

  return {
    total: items.length,
    photosCount,
    vectorsCount,
    totalBytes,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const idx = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024)),
  );
  const value = bytes / 1024 ** idx;
  return `${idx === 0 ? Math.round(value) : value.toFixed(value >= 100 ? 0 : 1)} ${units[idx]}`;
}
