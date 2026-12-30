import { z } from "zod";

export const categoryStatusSchema = z.enum(["published", "hidden"]);

export const categorySlugSchema = z
  .string()
  .trim()
  .min(1, "Slug is required.")
  .max(160)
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
  image_url: z.string().default(""),
  status: categoryStatusSchema.default("published"),
  sort_order: z.number(),
  product_count: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const saveCategoryInputSchema = z.object({
  name: z.string().trim().min(1, "Category name is required.").max(160),
  slug: categorySlugSchema,
  description: z.string().trim().max(1000).default(""),
  image: z.string().trim().max(2000).default(""),
  status: categoryStatusSchema.default("published"),
});

export const toggleCategoryStatusSchema = z.object({
  id: z.string().uuid(),
  status: categoryStatusSchema,
});

export const reorderCategoriesSchema = z.object({
  orderedIds: z.array(z.string().uuid()).min(1),
});

export type CategoryApiDto = z.infer<typeof categoryApiSchema>;
export type SaveCategoryInput = z.infer<typeof saveCategoryInputSchema>;
