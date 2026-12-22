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
  gallery_ids: ids,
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
  scope: optionalText,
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
