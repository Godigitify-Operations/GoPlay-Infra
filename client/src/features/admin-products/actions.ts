"use server";

import { revalidatePath } from "next/cache";

import { routes } from "@/config/routes";
import {
  deleteProductSchema,
  type ProductApiDto,
  productApiSchema,
  reorderProductsSchema,
  saveProductInputSchema,
  type SaveProductInput,
  toggleProductStatusSchema,
} from "@/features/admin-products/schemas";
import type {
  AdminProduct,
  ProductStatus,
} from "@/features/admin-products/types";
import { ApiError, apiFetch } from "@/server/api";
import { getSession } from "@/server/session";

export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

function mapProduct(dto: ProductApiDto): AdminProduct {
  return {
    id: dto.id,
    slug: dto.slug,
    name: dto.name,
    categorySlug: dto.category_slug,
    categoryName: dto.category_name,
    subCategory: dto.sub_category,
    summary: dto.summary,
    image: dto.image_url,
    status: dto.status,
    sortOrder: dto.sort_order,
    featured: dto.is_featured,
    specs: dto.specs,
    datasheet: dto.datasheet,
    faqs: dto.faqs,
    relatedSlugs: dto.related_slugs,
    updatedAt: dto.updated_at,
  };
}

function revalidateProductPaths(productId?: string) {
  revalidatePath(routes.admin.catalogueProducts);
  revalidatePath(routes.admin.catalogueCategories);
  if (productId) {
    revalidatePath(routes.admin.catalogueProductDetail(productId));
    revalidatePath(routes.admin.catalogueProductEdit(productId));
  }
}

async function ensureAdminSession() {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return null;
  }
  return session;
}

function toApiBody(input: SaveProductInput) {
  const cleanedSpecs = input.specs.filter(
    (row) => row.label.trim().length > 0 || row.value.trim().length > 0,
  );
  const cleanedFaqs = input.faqs.filter(
    (item) => item.question.trim().length > 0 || item.answer.trim().length > 0,
  );
  const cleanedDatasheet =
    input.datasheet && input.datasheet.url.trim().length > 0
      ? {
          title: input.datasheet.title.trim(),
          url: input.datasheet.url.trim(),
        }
      : null;

  return {
    name: input.name,
    slug: input.slug,
    category_slug: input.categorySlug,
    sub_category: input.subCategory,
    summary: input.summary,
    image_url: input.image,
    status: input.status,
    is_featured: input.featured,
    specs: cleanedSpecs,
    datasheet: cleanedDatasheet,
    faqs: cleanedFaqs,
    related_slugs: input.relatedSlugs,
  };
}

function handleApiError<T>(err: unknown, fallback: string): ActionResult<T> {
  if (err instanceof ApiError) {
    return {
      ok: false,
      error: err.message || fallback,
      fieldErrors: err.fields,
    };
  }
  return { ok: false, error: fallback };
}

export async function createProductAction(
  input: SaveProductInput,
): Promise<ActionResult<AdminProduct>> {
  const session = await ensureAdminSession();
  if (!session) {
    return { ok: false, error: "Admin sign-in is required." };
  }

  const parsed = saveProductInputSchema.safeParse(input);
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
    const data = await apiFetch<unknown>("/api/v1/admin/products", {
      method: "POST",
      session,
      body: JSON.stringify(toApiBody(parsed.data)),
    });
    const product = mapProduct(productApiSchema.parse(data));
    revalidateProductPaths(product.id);
    return { ok: true, data: product };
  } catch (err) {
    return handleApiError(err, "Unable to create product.");
  }
}

export async function updateProductAction(
  id: string,
  input: SaveProductInput,
): Promise<ActionResult<AdminProduct>> {
  const session = await ensureAdminSession();
  if (!session) {
    return { ok: false, error: "Admin sign-in is required." };
  }

  const parsed = saveProductInputSchema.safeParse(input);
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
      `/api/v1/admin/products/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        session,
        body: JSON.stringify(toApiBody(parsed.data)),
      },
    );
    const product = mapProduct(productApiSchema.parse(data));
    revalidateProductPaths(product.id);
    return { ok: true, data: product };
  } catch (err) {
    return handleApiError(err, "Unable to save product changes.");
  }
}

export async function toggleProductVisibilityAction(
  id: string,
  status: ProductStatus,
): Promise<ActionResult<AdminProduct>> {
  const session = await ensureAdminSession();
  if (!session) {
    return { ok: false, error: "Admin sign-in is required." };
  }

  const parsed = toggleProductStatusSchema.safeParse({ id, status });
  if (!parsed.success) {
    return { ok: false, error: "Invalid product status update." };
  }

  try {
    const data = await apiFetch<unknown>(
      `/api/v1/admin/products/${encodeURIComponent(parsed.data.id)}`,
      {
        method: "PATCH",
        session,
        body: JSON.stringify({ status: parsed.data.status }),
      },
    );
    const product = mapProduct(productApiSchema.parse(data));
    revalidateProductPaths(product.id);
    return { ok: true, data: product };
  } catch (err) {
    return handleApiError(err, "Unable to update product visibility.");
  }
}

export async function reorderProductsAction(
  orderedIds: string[],
): Promise<ActionResult> {
  const session = await ensureAdminSession();
  if (!session) {
    return { ok: false, error: "Admin sign-in is required." };
  }

  const parsed = reorderProductsSchema.safeParse({ orderedIds });
  if (!parsed.success) {
    return { ok: false, error: "Invalid product order." };
  }

  try {
    await apiFetch<void>("/api/v1/admin/products/reorder", {
      method: "POST",
      session,
      body: JSON.stringify({ ordered_ids: parsed.data.orderedIds }),
    });
    revalidateProductPaths();
    return { ok: true, data: undefined };
  } catch (err) {
    return handleApiError(err, "Unable to save product order.");
  }
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  const session = await ensureAdminSession();
  if (!session) {
    return { ok: false, error: "Admin sign-in is required." };
  }

  const parsed = deleteProductSchema.safeParse({ id });
  if (!parsed.success) {
    return { ok: false, error: "Invalid product ID." };
  }

  try {
    await apiFetch<void>(
      `/api/v1/admin/products/${encodeURIComponent(parsed.data.id)}`,
      {
        method: "DELETE",
        session,
      },
    );
    revalidateProductPaths(parsed.data.id);
    return { ok: true, data: undefined };
  } catch (err) {
    return handleApiError(err, "Unable to delete product.");
  }
}
