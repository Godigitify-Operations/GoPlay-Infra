import "server-only";

import { z } from "zod";

import {
  type CategoryApiDto,
  categoryApiSchema,
} from "@/features/admin-categories/schemas";
import type { AdminCategory } from "@/features/admin-categories/types";
import { apiFetch } from "@/server/api";
import { requireAdmin } from "@/server/session";

export {
  CATEGORY_IMAGE_PRESETS,
  computeCategoriesSummary,
} from "@/features/admin-categories/lib/constants";

function mapCategory(dto: CategoryApiDto): AdminCategory {
  return {
    id: dto.id,
    slug: dto.slug,
    name: dto.name,
    description: dto.description,
    image: dto.image_url,
    productCount: dto.product_count,
    status: dto.status,
    sortOrder: dto.sort_order,
    updatedAt: dto.updated_at,
  };
}

export async function getAdminCategories(): Promise<AdminCategory[]> {
  const session = await requireAdmin();
  const data = await apiFetch<unknown>("/api/v1/admin/categories", {
    session,
  });
  return z.array(categoryApiSchema).parse(data).map(mapCategory);
}

export async function getAdminCategoryById(
  id: string,
): Promise<AdminCategory | null> {
  const categories = await getAdminCategories();
  return (
    categories.find((item) => item.id === id || item.slug === id) ?? null
  );
}
