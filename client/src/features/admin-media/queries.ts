import "server-only";

import { readdir, stat } from "node:fs/promises";
import path from "node:path";

import type {
  MediaFolderKey,
  MediaItem,
} from "@/features/admin-media/types";
import { MEDIA_FOLDERS } from "@/features/admin-media/utils";

const FOLDER_LABELS = new Map<MediaFolderKey, string>(
  MEDIA_FOLDERS.map((folder) => [folder.key, folder.label]),
);

const ALLOWED_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".svg"]);

function resolveFolderKey(relativeDir: string): MediaFolderKey {
  const firstSegment = relativeDir.split(path.sep)[0];
  switch (firstSegment) {
    case "catalogue":
      return "catalogue";
    case "home":
      return "home";
    case "products":
      return "products";
    case "services":
      return "services";
    case "shop":
      return "shop";
    default:
      return "root";
  }
}

async function scanImagesDir(
  baseDir: string,
  currentDir: string,
  results: MediaItem[],
): Promise<void> {
  let entries;
  try {
    entries = await readdir(currentDir, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    const fullPath = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      await scanImagesDir(baseDir, fullPath, results);
      continue;
    }

    const ext = path.extname(entry.name).toLowerCase();
    if (!ALLOWED_EXTS.has(ext)) continue;

    try {
      const info = await stat(fullPath);
      const relativePath = path.relative(baseDir, fullPath);
      const relativeDir = path.dirname(relativePath);
      const folder =
        relativeDir === "." ? "root" : resolveFolderKey(relativeDir);
      const urlPath = `/images/${relativePath.split(path.sep).join("/")}`;

      results.push({
        id: urlPath,
        name: entry.name,
        url: urlPath,
        folder,
        folderLabel: FOLDER_LABELS.get(folder) ?? "General",
        ext: ext.replace(".", "").toUpperCase(),
        kind: ext === ".svg" ? "vector" : "photo",
        sizeBytes: info.size,
        updatedAt: info.mtime.toISOString(),
      });
    } catch {
      // Skip unreadable files safely.
    }
  }
}

export async function getAdminMedia(): Promise<MediaItem[]> {
  const imagesRoot = path.join(process.cwd(), "public", "images");
  const items: MediaItem[] = [];

  await scanImagesDir(imagesRoot, imagesRoot, items);

  return items.sort(
    (a, b) =>
      a.folderLabel.localeCompare(b.folderLabel) ||
      a.name.localeCompare(b.name),
  );
}
