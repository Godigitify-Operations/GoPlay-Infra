/**
 * Zod schemas for the admin forms. They mirror the FastAPI (Pydantic) rules so
 * the admin sees mistakes before saving; FastAPI still checks everything.
 */
import { z } from "zod";

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

const name = z.string().trim().min(1, "Required").max(200);
const slug = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Required")
  .max(120)
  .regex(SLUG_PATTERN, "Use lower-case letters, numbers and single hyphens, e.g. artificial-turf");
const optionalText = z.string().nullable();
const id = z.number().int().positive();
const nullableId = id.nullable();
const ids = z.array(id);
/** Lists of short texts are edited as {value} rows (react-hook-form needs objects). */
/** Optional link: empty, or starting with one of `prefixes`. */
const optionalLink = (prefixes: string[], message: string) =>
  z
    .string()
    .trim()
    .max(2000)
    .nullable()
    .refine((v) => !v || prefixes.some((p) => v.startsWith(p)), message);
const youtube = optionalLink(
  ["https://www.youtube.com/", "https://youtube.com/", "https://youtu.be/"],
  "Use a YouTube link, e.g. https://youtu.be/...",
);
const httpsLink = optionalLink(["https://"], "Use a full link starting with https://");
const optionalNumber = (min: number, max: number) => z.number().int().min(min).max(max).nullable();
const textRows = (max: number) =>
  z.array(z.object({ value: z.string().trim().min(1, "Required").max(200) })).max(max);

export const toRows = (items: string[]) => items.map((value) => ({ value }));
export const fromRows = (rows: { value: string }[]) => rows.map((r) => r.value);

export const STATUSES = ["draft", "published", "archived"] as const;
const status = z.enum(STATUSES);

export const seoSchema = z.object({
  title: z.string().max(70, "Keep it under 70 characters").nullable(),
  description: z.string().max(300, "Keep it under 300 characters").nullable(),
  og_image_id: nullableId,
  canonical: z.string().max(1024).nullable(),
  noindex: z.boolean(),
});

const content = {
  status,
  sort_order: z.number().int().min(0).max(100_000),
  seo: seoSchema,
};

export const categorySchema = z.object({
  ...content,
  name,
  slug,
  group: z.enum([
    "sports_products",
    "play_and_spaces",
    "training_equipment",
    "flooring",
    "merchandise",
  ]),
  parent_id: nullableId,
  summary: optionalText,
  hero_image_id: nullableId,
  catalogue_id: nullableId,
});

export const productSchema = z.object({
  ...content,
  name,
  slug,
  sku: optionalText,
  category_id: id,
  description: optionalText,
  specs: z
    .array(
      z.object({
        label: z.string().trim().min(1, "Required").max(200),
        value: z.string().max(500),
      }),
    )
    .max(100),
  variants: textRows(100),
  datasheet_id: nullableId,
  enquiry_enabled: z.boolean(),
  gallery_ids: ids,
  service_ids: ids,
});

export const serviceSchema = z.object({
  ...content,
  name,
  slug,
  group: z.enum([
    "surfaces_and_flooring",
    "play_equipment",
    "courts_grounds_training",
    "fitness",
    "furniture",
  ]),
  summary: optionalText,
  intro: optionalText,
  hero_image_id: nullableId,
  surface_options: textRows(50),
  process: z
    .array(
      z.object({
        title: z.string().trim().min(1, "Required").max(200),
        text: z.string().max(2000),
      }),
    )
    .max(30),
  brochure_id: nullableId,
  video_id: nullableId,
  video_url: youtube,
  gallery_ids: ids,
  application_ids: ids,
  product_ids: ids,
});

export const industrySchema = z.object({
  ...content,
  name,
  slug,
  summary: optionalText,
  needs: optionalText,
  hero_image_id: nullableId,
});

export const projectSchema = z.object({
  ...content,
  title: name,
  slug,
  location: optionalText,
  year: z.number().int().min(1990).max(2100).nullable(),
  client_name: optionalText,
  client_permission: z.boolean(),
  scope: optionalText,
  area_sqft: optionalNumber(1, 100_000_000),
  duration: z.string().trim().max(100).nullable(),
  before_image_id: nullableId,
  video_id: nullableId,
  video_url: youtube,
  industry_id: nullableId,
  featured: z.boolean(),
  gallery_ids: ids,
  service_ids: ids,
  product_ids: ids,
  category_ids: ids,
});

export const faqSchema = z.object({
  question: z.string().trim().min(1, "Required").max(500),
  answer: z.string().trim().min(1, "Required").max(20_000),
  topic: name,
  service_id: nullableId,
  category_id: nullableId,
  status,
  sort_order: z.number().int().min(0).max(100_000),
});

export const pageSchema = z.object({
  title: name,
  slug,
  blocks: z
    .array(
      z.object({
        heading: z.string().trim().max(200),
        body: z.string().trim().min(1, "Required").max(20_000),
      }),
    )
    .max(100),
  status,
  seo: seoSchema,
});

const sitePath = z
  .string()
  .trim()
  .min(1, "Required")
  .max(1024)
  .refine((v) => v.startsWith("/") && !v.startsWith("//") && !/\s/.test(v), {
    message: "A path on this site, starting with / (e.g. /old-page)",
  });

export const redirectSchema = z.object({
  from_path: sitePath,
  to_path: z
    .string()
    .trim()
    .min(1, "Required")
    .max(1024)
    .refine((v) => v.startsWith("https://") || (v.startsWith("/") && !v.startsWith("//")), {
      message: "A path starting with / or a full https:// address",
    }),
  code: z.union([z.literal(301), z.literal(302)]),
});

// --- Site settings and site lists ---------------------------------------------

const short = (max: number) => z.string().trim().max(max).nullable();

export const siteSettingsSchema = z.object({
  logo_id: nullableId,
  logo_dark_id: nullableId,
  phone: short(20).refine((v) => !v || /^[0-9+\-() ]{7,20}$/.test(v), "Use digits, spaces, + or -"),
  whatsapp: short(15).refine(
    (v) => !v || /^[1-9][0-9]{9,14}$/.test(v),
    "Digits only with the country code, e.g. 919812345678",
  ),
  email: z
    .string()
    .trim()
    .max(254)
    .nullable()
    .refine((v) => !v || z.email().safeParse(v).success, "Enter a valid email"),
  address: optionalText,
  hours: short(200),
  map_url: httpsLink,
  gstin: short(15).refine(
    (v) => !v || /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(v),
    "15-character GSTIN, e.g. 07ABCDE1234F1Z5",
  ),
  facebook_url: httpsLink,
  instagram_url: httpsLink,
  linkedin_url: httpsLink,
  youtube_url: httpsLink,
  x_url: httpsLink,
  year_established: optionalNumber(1950, 2100),
  projects_completed: optionalNumber(0, 1_000_000),
  states_covered: optionalNumber(0, 36),
  google_rating: z
    .string()
    .trim()
    .nullable()
    .refine((v) => !v || (/^[1-5](\.[0-9])?$/.test(v) && Number(v) <= 5), "From 1.0 to 5.0"),
  google_review_count: optionalNumber(0, 10_000_000),
  google_reviews_url: httpsLink,
  free_site_visit_cities: optionalText,
  response_time: short(200),
  warranty: optionalText,
  home_hero_image_id: nullableId,
  about_hero_image_id: nullableId,
  about_intro: optionalText,
  vision: optionalText,
  mission: optionalText,
  team_photo_ids: ids,
  office_photo_ids: ids,
});

const listItem = { status, sort_order: z.number().int().min(0).max(100_000) };

export const homeSportSchema = z.object({
  ...listItem,
  name,
  category_id: nullableId,
  image_id: nullableId,
});

export const testimonialSchema = z.object({
  ...listItem,
  name,
  role: short(120),
  organisation: short(200),
  quote: z.string().trim().min(1, "Required").max(2000),
  rating: optionalNumber(1, 5),
  photo_id: nullableId,
  project_id: nullableId,
  industry_id: nullableId,
  show_on_home: z.boolean(),
});

export const clientLogoSchema = z.object({
  ...listItem,
  name,
  logo_id: nullableId,
  website_url: httpsLink,
});

export const certificationSchema = z
  .object({
    ...listItem,
    name,
    issuer: short(200),
    summary: optionalText,
    image_id: nullableId,
    document_id: nullableId,
  })
  .refine((v) => v.status !== "published" || v.image_id || v.document_id, {
    path: ["document_id"],
    message: "Add the certificate (file or image) before publishing.",
  });

export const leaderSchema = z.object({
  ...listItem,
  name,
  role: z.string().trim().min(1, "Required").max(120),
  bio: optionalText,
  photo_id: nullableId,
  linkedin_url: httpsLink,
});

export const milestoneSchema = z.object({
  ...listItem,
  year: z.number().int().min(1950).max(2100),
  title: name,
  text: optionalText,
  image_id: nullableId,
});

export const industryPackageSchema = z.object({
  ...listItem,
  industry_id: id,
  name,
  summary: optionalText,
  items: textRows(30),
  image_id: nullableId,
});

export type SiteSettingsValues = z.infer<typeof siteSettingsSchema>;

export type SeoValues = z.infer<typeof seoSchema>;
export type FaqValues = z.infer<typeof faqSchema>;
export type PageValues = z.infer<typeof pageSchema>;
export type RedirectValues = z.infer<typeof redirectSchema>;
export type CategoryValues = z.infer<typeof categorySchema>;
export type ProductValues = z.infer<typeof productSchema>;
export type ServiceValues = z.infer<typeof serviceSchema>;
export type IndustryValues = z.infer<typeof industrySchema>;
export type ProjectValues = z.infer<typeof projectSchema>;

export const emptySeo: SeoValues = {
  title: null,
  description: null,
  og_image_id: null,
  canonical: null,
  noindex: false,
};

export function seoFrom(seo: Partial<SeoValues> | null | undefined): SeoValues {
  return { ...emptySeo, ...(seo ?? {}) };
}
