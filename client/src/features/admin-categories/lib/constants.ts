import type {
  AdminCategory,
  CategoriesSummary,
} from "@/features/admin-categories/types";

export const CATEGORY_IMAGE_PRESETS = [
  { label: "Cricket", src: "/images/catalogue/cricket.jpg" },
  { label: "Football", src: "/images/catalogue/football.jpg" },
  { label: "Basketball", src: "/images/catalogue/basketball.jpg" },
  { label: "Playground", src: "/images/catalogue/playground.jpg" },
  { label: "Badminton", src: "/images/catalogue/badminton.jpg" },
  { label: "Wooden", src: "/images/catalogue/wooden.jpg" },
] as const;

export function computeCategoriesSummary(
  categories: AdminCategory[],
): CategoriesSummary {
  let publishedCount = 0;
  let hiddenCount = 0;
  let assignedProductsCount = 0;

  for (const category of categories) {
    if (category.status === "published") publishedCount += 1;
    else hiddenCount += 1;
    assignedProductsCount += category.productCount;
  }

  return {
    total: categories.length,
    publishedCount,
    hiddenCount,
    assignedProductsCount,
  };
}
