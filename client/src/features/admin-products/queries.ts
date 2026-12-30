import "server-only";

import { z } from "zod";

import {
  categoryApiSchema,
  type CategoryApiDto,
  type ProductApiDto,
  productApiSchema,
  productListApiSchema,
} from "@/features/admin-products/schemas";
import type {
  AdminProduct,
  ProductCategoryInfo,
} from "@/features/admin-products/types";
import { ApiError, apiFetch } from "@/server/api";
import { requireAdmin } from "@/server/session";

export { computeProductsSummary } from "@/features/admin-products/lib/summary";

function mapCategory(dto: CategoryApiDto): ProductCategoryInfo {
  return {
    slug: dto.slug,
    name: dto.name,
    description: dto.description,
  };
}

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

export async function getAdminProductCategories(): Promise<
  ProductCategoryInfo[]
> {
  const session = await requireAdmin();
  const data = await apiFetch<unknown>("/api/v1/admin/categories", {
    session,
  });
  const parsed = z.array(categoryApiSchema).parse(data);
  return parsed.map(mapCategory);
}

const PRODUCTS_PAGE_SIZE = 200;

export async function getAdminProducts(): Promise<AdminProduct[]> {
  const session = await requireAdmin();
  const firstData = await apiFetch<unknown>("/api/v1/admin/products", {
    session,
    searchParams: { page: 1, page_size: PRODUCTS_PAGE_SIZE },
  });
  const firstPage = productListApiSchema.parse(firstData);
  const items = [...firstPage.items];

  const totalPages = Math.ceil(firstPage.total / PRODUCTS_PAGE_SIZE);
  if (totalPages > 1) {
    const restPages = await Promise.all(
      Array.from({ length: totalPages - 1 }, (_, index) =>
        apiFetch<unknown>("/api/v1/admin/products", {
          session,
          searchParams: { page: index + 2, page_size: PRODUCTS_PAGE_SIZE },
        }).then((data) => productListApiSchema.parse(data).items),
      ),
    );
    for (const pageItems of restPages) {
      items.push(...pageItems);
    }
  }

  return items.map(mapProduct);
}

export async function getAdminProductById(
  idOrSlug: string,
): Promise<AdminProduct | null> {
  const session = await requireAdmin();
  try {
    const data = await apiFetch<unknown>(
      `/api/v1/admin/products/${encodeURIComponent(idOrSlug)}`,
      { session },
    );
    return mapProduct(productApiSchema.parse(data));
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return null;
    }
    throw err;
  }
}
