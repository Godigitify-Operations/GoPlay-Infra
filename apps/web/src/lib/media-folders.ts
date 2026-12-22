/**
 * Folders for uploaded files, by page then section: "home/hero", "about/team",
 * "products/cricket/cricket-turf/gallery". Every image, document and video is uploaded,
 * the logo included; only the favicon and app icons ship with the code (src/app).
 *
 * UploadThing has no real folders, so every file's
 * UploadThing name starts with its folder, e.g. "products/cricket/cricket-turf/hero.jpg".
 * Keep in step with apps/api/app/core/media_folders.py.
 */
export const MEDIA_FOLDER_ROOTS = [
  { value: "brand", label: "Brand (logo files)" },
  { value: "home", label: "Home page" },
  { value: "about", label: "About page" },
  { value: "products", label: "Products" },
  { value: "services", label: "Services" },
  { value: "projects", label: "Projects" },
  { value: "industries", label: "Industries" },
  { value: "contact", label: "Contact page" },
  { value: "shop", label: "Shop" },
  { value: "misc", label: "Misc (not sorted yet)" },
] as const;

export const DEFAULT_MEDIA_FOLDER = "misc";

const roots = MEDIA_FOLDER_ROOTS.map((r) => r.value).join("|");
export const MEDIA_FOLDER_PATTERN = new RegExp(`^(?:${roots})(?:/[a-z0-9]+(?:-[a-z0-9]+)*){0,3}$`);

export function isMediaFolder(value: string): boolean {
  return value.length <= 200 && MEDIA_FOLDER_PATTERN.test(value);
}

/** "Cricket Turf!" -> "cricket-turf" */
export function slugSegment(value: string | null | undefined): string {
  return (value ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
}

/**
 * Folder of one item, e.g. mediaFolder("products", "cricket", "cricket-turf").
 * `null` while a part is still empty (a new item without a slug yet).
 */
export function mediaFolder(root: string, ...parts: (string | null | undefined)[]): string | null {
  const slugs = parts.map(slugSegment);
  return slugs.every(Boolean) ? [root, ...slugs].join("/") : null;
}

/** Add a section to an item's folder: "products/cricket/cricket-turf" + "gallery". */
export function sectionFolder(base: string | null, section?: string): string | null {
  if (!base) return null;
  return section ? `${base}/${slugSegment(section)}` : base;
}

/** Clean file name kept on UploadThing and in the library: "My Photo (1).JPG" -> "my-photo-1.jpg". */
export function cleanFileName(name: string): string {
  const dot = name.lastIndexOf(".");
  const base = slugSegment(dot > 0 ? name.slice(0, dot) : name) || "file";
  const ext = dot > 0 ? slugSegment(name.slice(dot + 1)).slice(0, 10) : "";
  return ext ? `${base}.${ext}` : base;
}
