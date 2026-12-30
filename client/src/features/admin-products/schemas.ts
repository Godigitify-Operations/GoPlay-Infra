import { z } from "zod";

export const productStatusSchema = z.enum(["published", "draft", "hidden"]);

export const productSpecSchema = z.object({
  id: z.string().min(1).max(80),
  label: z.string().max(160),
  value: z.string().max(500),
});

export const productFaqSchema = z.object({
  id: z.string().min(1).max(80),
  question: z.string().max(500),
  answer: z.string().max(2000),
});

export const productDatasheetSchema = z.object({
  title: z.string().trim().min(1, "Datasheet title is required.").max(200),
  url: z.string().trim().min(1, "Datasheet URL is required.").max(1000),
});

export const slugSchema = z
  .string()
  .trim()
  .min(1, "Slug is required.")
  .max(200)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use lowercase letters, numbers, and hyphens only.",
  );

export const categoryApiSchema = z.object({
  id: z.string(),
  parent_id: z.string().nullable(),
  name: z.string(),
  slug: z.string(),
  description: z.string(),
  sort_order: z.number(),
  product_count: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const productApiSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  category_id: z.string(),
  category_slug: z.string(),
  category_name: z.string(),
  sub_category: z.string(),
  summary: z.string(),
  image_url: z.string(),
  status: productStatusSchema,
  sort_order: z.number(),
  is_featured: z.boolean(),
  specs: z.array(productSpecSchema),
  datasheet: productDatasheetSchema.nullable(),
  faqs: z.array(productFaqSchema),
  related_slugs: z.array(z.string()),
  created_at: z.string(),
  updated_at: z.string(),
});

export const productListApiSchema = z.object({
  items: z.array(productApiSchema),
  total: z.number(),
  page: z.number(),
  page_size: z.number(),
  summary: z.object({
    total: z.number(),
    published_count: z.number(),
    hidden_or_draft_count: z.number(),
    complete_specs_count: z.number(),
  }),
});

export const saveProductInputSchema = z.object({
  name: z.string().trim().min(1, "Product name is required.").max(200),
  slug: slugSchema,
  categorySlug: z.string().trim().min(1, "Category is required.").max(160),
  subCategory: z.string().trim().max(160).default(""),
  summary: z.string().trim().max(2000).default(""),
  image: z.string().trim().max(2000).default(""),
  status: productStatusSchema.default("draft"),
  featured: z.boolean().default(false),
  specs: z.array(productSpecSchema).default([]),
  datasheet: productDatasheetSchema.nullable().default(null),
  faqs: z.array(productFaqSchema).default([]),
  relatedSlugs: z.array(z.string()).default([]),
});

export const toggleProductStatusSchema = z.object({
  id: z.string().uuid(),
  status: productStatusSchema,
});

export const reorderProductsSchema = z.object({
  orderedIds: z.array(z.string().uuid()).min(1),
});

export const deleteProductSchema = z.object({
  id: z.string().uuid(),
});

export type SaveProductInput = z.infer<typeof saveProductInputSchema>;
export type ProductApiDto = z.infer<typeof productApiSchema>;
export type CategoryApiDto = z.infer<typeof categoryApiSchema>;
