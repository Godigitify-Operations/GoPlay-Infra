/**
 * Folders for uploaded files. Only content managed in the admin is uploaded;
 * static design files (logo, icons, hero art, 3D hero model) live in public/.
 *
 * UploadThing has no real folders, so every file's
 * UploadThing name starts with its folder, e.g. "products/cricket/cricket-turf/hero.jpg".
 * Keep in step with apps/api/app/core/media_folders.py.
 */
export const MEDIA_FOLDER_ROOTS = [
  { value: "products", label: "Products" },
  { value: "services", label: "Services" },
  { value: "projects", label: "Projects" },
  { value: "industries", label: "Industries" },
  { value: "about", label: "About (leadership, team, office)" },
  { value: "clients", label: "Client logos" },
  { value: "testimonials", label: "Testimonials" },
  { value: "certifications", label: "Certifications" },
  { value: "documents", label: "Documents (brochures, catalogues)" },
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

/** Join a root and slugs into a folder path, skipping empty parts (e.g. a new item without a slug yet). */
export function mediaFolder(root: string, ...parts: (string | null | undefined)[]): string {
  return [root, ...parts.map(slugSegment).filter(Boolean)].slice(0, 4).join("/");
}

/** Clean file name kept on UploadThing and in the library: "My Photo (1).JPG" -> "my-photo-1.jpg". */
export function cleanFileName(name: string): string {
  const dot = name.lastIndexOf(".");
  const base = slugSegment(dot > 0 ? name.slice(0, dot) : name) || "file";
  const ext = dot > 0 ? slugSegment(name.slice(dot + 1)).slice(0, 10) : "";
  return ext ? `${base}.${ext}` : base;
}
