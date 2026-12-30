"use server";

import { revalidatePath } from "next/cache";

import { routes } from "@/config/routes";
import {
  type CategoryApiDto,
  categoryApiSchema,
  reorderCategoriesSchema,
  type SaveCategoryInput,
  saveCategoryInputSchema,
  toggleCategoryStatusSchema,
} from "@/features/admin-categories/schemas";
import type {
  AdminCategory,
  CategoryStatus,
} from "@/features/admin-categories/types";
import { ApiError, apiFetch } from "@/server/api";
import { getSession } from "@/server/session";

export type CategoryActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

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

function revalidateCategoryPaths(categoryId?: string) {
  revalidatePath(routes.admin.catalogueCategories);
  revalidatePath(routes.admin.catalogueProducts);
  revalidatePath(routes.admin.catalogueProductNew);
  if (categoryId) {
    revalidatePath(routes.admin.catalogueCategoryDetail(categoryId));
    revalidatePath(routes.admin.catalogueCategoryEdit(categoryId));
  }
}

async function ensureAdminSession() {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return null;
  }
  return session;
}

function handleApiError<T>(
  err: unknown,
  fallback: string,
): CategoryActionResult<T> {
  if (err instanceof ApiError) {
    return {
      ok: false,
      error: err.message || fallback,
      fieldErrors: err.fields,
    };
  }
  return { ok: false, error: fallback };
}

export async function createCategoryAction(
  input: SaveCategoryInput,
): Promise<CategoryActionResult<AdminCategory>> {
  const session = await ensureAdminSession();
  if (!session) {
    return { ok: false, error: "Admin sign-in is required." };
  }

  const parsed = saveCategoryInputSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".") || "form";
      fieldErrors[key] = issue.message;
    }
    return {
      ok: false,
      error: "Please check the highlighted fields.",
      fieldErrors,
    };
  }

  try {
    const data = await apiFetch<unknown>("/api/v1/admin/categories", {
      method: "POST",
      session,
      body: JSON.stringify({
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description,
        image_url: parsed.data.image,
        status: parsed.data.status,
      }),
    });
    const category = mapCategory(categoryApiSchema.parse(data));
    revalidateCategoryPaths(category.id);
    return { ok: true, data: category };
  } catch (err) {
    return handleApiError(err, "Unable to create category.");
  }
}

export async function updateCategoryAction(
  id: string,
  input: SaveCategoryInput,
): Promise<CategoryActionResult<AdminCategory>> {
  const session = await ensureAdminSession();
  if (!session) {
    return { ok: false, error: "Admin sign-in is required." };
  }

  const parsed = saveCategoryInputSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".") || "form";
      fieldErrors[key] = issue.message;
    }
    return {
      ok: false,
      error: "Please check the highlighted fields.",
      fieldErrors,
    };
  }

  try {
    const data = await apiFetch<unknown>(
      `/api/v1/admin/categories/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        session,
        body: JSON.stringify({
          name: parsed.data.name,
          slug: parsed.data.slug,
          description: parsed.data.description,
          image_url: parsed.data.image,
          status: parsed.data.status,
        }),
      },
    );
    const category = mapCategory(categoryApiSchema.parse(data));
    revalidateCategoryPaths(category.id);
    return { ok: true, data: category };
  } catch (err) {
    return handleApiError(err, "Unable to save category changes.");
  }
}

export async function toggleCategoryVisibilityAction(
  id: string,
  status: CategoryStatus,
): Promise<CategoryActionResult<AdminCategory>> {
  const session = await ensureAdminSession();
  if (!session) {
    return { ok: false, error: "Admin sign-in is required." };
  }

  const parsed = toggleCategoryStatusSchema.safeParse({ id, status });
  if (!parsed.success) {
    return { ok: false, error: "Invalid category status update." };
  }

  try {
    const data = await apiFetch<unknown>(
      `/api/v1/admin/categories/${encodeURIComponent(parsed.data.id)}`,
      {
        method: "PATCH",
        session,
        body: JSON.stringify({ status: parsed.data.status }),
      },
    );
    const category = mapCategory(categoryApiSchema.parse(data));
    revalidateCategoryPaths(category.id);
    return { ok: true, data: category };
  } catch (err) {
    return handleApiError(err, "Unable to update category visibility.");
  }
}

export async function reorderCategoriesAction(
  orderedIds: string[],
): Promise<CategoryActionResult> {
  const session = await ensureAdminSession();
  if (!session) {
    return { ok: false, error: "Admin sign-in is required." };
  }

  const parsed = reorderCategoriesSchema.safeParse({ orderedIds });
  if (!parsed.success) {
    return { ok: false, error: "Invalid category order." };
  }

  try {
    await apiFetch<void>("/api/v1/admin/categories/reorder", {
      method: "POST",
      session,
      body: JSON.stringify({ ordered_ids: parsed.data.orderedIds }),
    });
    revalidateCategoryPaths();
    return { ok: true, data: undefined };
  } catch (err) {
    return handleApiError(err, "Unable to save category order.");
  }
}
