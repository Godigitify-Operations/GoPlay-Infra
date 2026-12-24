type ShopItem = { slug: string; name: string; image: string; sizes: string[] };
type ShopCategory = { slug: string; name: string; image: string; items: ShopItem[] };

const sizes = ["S", "M", "L", "XL"];

// Sample data until the API is ready.
const categories: ShopCategory[] = [
  {
    slug: "t-shirts",
    name: "T-shirts",
    image: "/images/catalogue/tshirt.svg",
    items: [
      { slug: "team-t-shirt-blue", name: "Team T-shirt, blue", image: "/images/catalogue/tshirt.svg", sizes },
      { slug: "team-t-shirt-red", name: "Team T-shirt, red", image: "/images/catalogue/tshirt-red.svg", sizes },
      { slug: "team-t-shirt-green", name: "Team T-shirt, green", image: "/images/catalogue/tshirt-green.svg", sizes },
    ],
  },
  {
    slug: "trophies",
    name: "Trophies",
    image: "/images/catalogue/trophy.svg",
    items: [
      { slug: "winner-trophy", name: "Winner trophy", image: "/images/catalogue/trophy.svg", sizes: [] },
    ],
  },
];

export async function getShopCategories() {
  return categories;
}

export async function getShopCategory(slug: string) {
  return categories.find((category) => category.slug === slug) ?? null;
}

export async function getShopItem(categorySlug: string, itemSlug: string) {
  const category = await getShopCategory(categorySlug);
  const item = category?.items.find((entry) => entry.slug === itemSlug);
  return category && item ? { category, item } : null;
}
