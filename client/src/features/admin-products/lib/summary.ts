import type {
  AdminProduct,
  ProductsSummary,
} from "@/features/admin-products/types";

export function hasCompleteSpecs(specs: AdminProduct["specs"]): boolean {
  return (
    specs.length > 0 &&
    specs.every(
      (row) => row.label.trim().length > 0 && row.value.trim().length > 0,
    )
  );
}

export function computeProductsSummary(
  products: AdminProduct[],
): ProductsSummary {
  let publishedCount = 0;
  let hiddenOrDraftCount = 0;
  let completeSpecsCount = 0;

  for (const item of products) {
    if (item.status === "published") publishedCount += 1;
    else hiddenOrDraftCount += 1;
    if (hasCompleteSpecs(item.specs)) completeSpecsCount += 1;
  }

  return {
    total: products.length,
    publishedCount,
    hiddenOrDraftCount,
    completeSpecsCount,
  };
}
