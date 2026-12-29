import type {
  AdminCategory,
  CategoriesSummary,
} from "@/features/admin-categories/types";
import { getAdminProducts } from "@/features/admin-products/queries";

export const CATEGORY_IMAGE_PRESETS = [
  { label: "Cricket", src: "/images/catalogue/cricket.jpg" },
  { label: "Football", src: "/images/catalogue/football.jpg" },
  { label: "Basketball", src: "/images/catalogue/basketball.jpg" },
  { label: "Playground", src: "/images/catalogue/playground.jpg" },
  { label: "Badminton", src: "/images/catalogue/badminton.jpg" },
  { label: "Wooden", src: "/images/catalogue/wooden.jpg" },
] as const;

// Sample categories derived alongside catalogue products until the backend API is ready.
const INITIAL_CATEGORIES: Omit<AdminCategory, "productCount">[] = [
  {
    id: "cat-sports",
    slug: "sports",
    name: "Sports",
    description: "Turf, mats, goals, hoops, and court items for schools, clubs, and arenas.",
    image: "/images/catalogue/football.jpg",
    status: "published",
    sortOrder: 1,
    updatedAt: "2026-12-22T10:30:00Z",
  },
  {
    id: "cat-play-and-spaces",
    slug: "play-and-spaces",
    name: "Play and spaces",
    description: "Swings, soft play units, and campus furniture for open and indoor zones.",
    image: "/images/catalogue/playground.jpg",
    status: "published",
    sortOrder: 2,
    updatedAt: "2026-12-18T14:15:00Z",
  },
  {
    id: "cat-training",
    slug: "training",
    name: "Training equipment",
    description: "Bowling machines, practice cages, perimeter nets, and poles.",
    image: "/images/catalogue/cricket.jpg",
    status: "published",
    sortOrder: 3,
    updatedAt: "2026-12-14T09:00:00Z",
  },
  {
    id: "cat-flooring",
    slug: "flooring",
    name: "Flooring",
    description: "Vinyl, synthetic, and sprung wooden indoor court flooring systems.",
    image: "/images/catalogue/wooden.jpg",
    status: "published",
    sortOrder: 4,
    updatedAt: "2026-12-10T16:40:00Z",
  },
  {
    id: "cat-merchandise",
    slug: "merchandise",
    name: "Merchandise",
    description: "Custom team apparel and event trophies for tournaments and annual days.",
    image: "/images/menu-courts.jpg",
    status: "published",
    sortOrder: 5,
    updatedAt: "2026-12-04T11:20:00Z",
  },
  {
    id: "cat-outdoor-fitness",
    slug: "outdoor-fitness",
    name: "Outdoor fitness",
    description: "Open-air gym machines and calisthenics stations for parks and societies.",
    image: "/images/catalogue/athletics.jpg",
    status: "hidden",
    sortOrder: 6,
    updatedAt: "2026-12-01T08:45:00Z",
  },
];

export async function getAdminCategories(): Promise<AdminCategory[]> {
  const products = await getAdminProducts();
  const countBySlug = new Map<string, number>();

  for (const product of products) {
    countBySlug.set(
      product.categorySlug,
      (countBySlug.get(product.categorySlug) ?? 0) + 1,
    );
  }

  return INITIAL_CATEGORIES.map((category) => ({
    ...category,
    productCount: countBySlug.get(category.slug) ?? 0,
  })).sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getAdminCategoryById(
  id: string,
): Promise<AdminCategory | null> {
  const categories = await getAdminCategories();
  return (
    categories.find((item) => item.id === id || item.slug === id) ?? null
  );
}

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
