import type {
  ShopColourKey,
  ShopFilterState,
  ShopPersonalisationKey,
  ShopProduct,
  ShopSize,
  ShopSortKey,
  ShopUseTag,
} from "./types";

export const PAGE_SIZE = 12;

export const SIZE_OPTIONS: readonly ShopSize[] = ["S", "M", "L", "XL", "XXL"];

export const COLOUR_OPTIONS: readonly {
  key: ShopColourKey;
  label: string;
  hex: string;
}[] = [
  { key: "blue", label: "Blue", hex: "#0033B8" },
  { key: "red", label: "Red", hex: "#E6222E" },
  { key: "green", label: "Green", hex: "#1B9800" },
  { key: "yellow", label: "Yellow", hex: "#FFCC0D" },
  { key: "ink", label: "Ink", hex: "#142438" },
  { key: "white", label: "White", hex: "#FFFFFF" },
];

export const USE_OPTIONS: readonly { key: ShopUseTag; label: string }[] = [
  { key: "schools", label: "Schools" },
  { key: "academies", label: "Academies" },
  { key: "sports-day", label: "Sports day" },
  { key: "events", label: "Events" },
];

export const PERS_OPTIONS: readonly {
  key: ShopPersonalisationKey;
  label: string;
}[] = [
  { key: "name-number", label: "Name + number" },
  { key: "logo-print", label: "Logo print" },
  { key: "engraving", label: "Engraving" },
];

export const SORT_OPTIONS: readonly { key: ShopSortKey; label: string }[] = [
  { key: "popular", label: "Popular" },
  { key: "price-asc", label: "Price: low to high" },
  { key: "price-desc", label: "Price: high to low" },
  { key: "newest", label: "Newest" },
];

export function isProductInStock(product: ShopProduct): boolean {
  if (product.purchaseEligibility === "quote") return true;
  if (product.variants && product.variants.length > 0) {
    return product.variants.some((v) => v.stock > 0);
  }
  return typeof product.stock !== "number" || product.stock > 0;
}

export function getPriceBounds(products: readonly ShopProduct[]): {
  min: number;
  max: number;
  hasPricedItems: boolean;
} {
  const prices = products
    .filter((p) => p.purchaseEligibility === "online" && p.price > 0)
    .map((p) => Math.round(p.price / 100));

  if (prices.length === 0) {
    return { min: 0, max: 0, hasPricedItems: false };
  }
  const rawMin = Math.min(...prices);
  const rawMax = Math.max(...prices);
  const min = Math.floor(rawMin / 50) * 50;
  const max = Math.ceil(rawMax / 50) * 50;
  return { min, max: Math.max(max, min + 50), hasPricedItems: true };
}

export function getDefaultFilters(): ShopFilterState {
  return {
    type: "",
    sizes: [],
    colours: [],
    minPrice: null,
    maxPrice: null,
    inStockOnly: false,
    uses: [],
    personalisation: [],
    sort: "popular",
    page: 1,
  };
}

export function parseShopFilters(params: URLSearchParams): ShopFilterState {
  const sizeSet = new Set<string>(SIZE_OPTIONS);
  const colourSet = new Set<string>(COLOUR_OPTIONS.map((c) => c.key));
  const useSet = new Set<string>(USE_OPTIONS.map((u) => u.key));
  const persSet = new Set<string>(PERS_OPTIONS.map((p) => p.key));
  const sortSet = new Set<string>(SORT_OPTIONS.map((s) => s.key));

  const type = (params.get("type") ?? "").trim().toLowerCase();
  const sizes = (params.get("size") ?? "")
    .split(",")
    .map((s) => s.trim().toUpperCase())
    .filter((s): s is ShopSize => sizeSet.has(s));
  const colours = (params.get("colour") ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter((s): s is ShopColourKey => colourSet.has(s));
  const uses = (params.get("use") ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter((s): s is ShopUseTag => useSet.has(s));

  const rawPers = params.get("pers") ?? "";
  const customisableParam = params.get("customisable") === "1";
  const personalisation = rawPers
    ? rawPers
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter((s): s is ShopPersonalisationKey => persSet.has(s))
    : customisableParam
      ? (["name-number", "logo-print", "engraving"] as ShopPersonalisationKey[])
      : [];

  let minPrice: number | null = null;
  let maxPrice: number | null = null;
  const priceParam = params.get("price") ?? "";
  if (priceParam.includes("-")) {
    const [rawMin, rawMax] = priceParam.split("-");
    const parsedMin = Number(rawMin);
    const parsedMax = Number(rawMax);
    if (Number.isFinite(parsedMin) && parsedMin >= 0) minPrice = parsedMin;
    if (Number.isFinite(parsedMax) && parsedMax > 0) maxPrice = parsedMax;
  }

  const inStockOnly = params.get("stock") === "1";
  const rawSort = (params.get("sort") ?? "popular").trim().toLowerCase();
  const sort: ShopSortKey = sortSet.has(rawSort)
    ? (rawSort as ShopSortKey)
    : "popular";

  const rawPage = Number(params.get("page") ?? "1");
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

  return {
    type,
    sizes,
    colours,
    minPrice,
    maxPrice,
    inStockOnly,
    uses,
    personalisation,
    sort,
    page,
  };
}

export function serializeShopFilters(
  filters: ShopFilterState,
  bounds: { min: number; max: number },
): string {
  const sp = new URLSearchParams();
  if (filters.type) sp.set("type", filters.type);
  if (filters.sizes.length > 0) sp.set("size", filters.sizes.join(","));
  if (filters.colours.length > 0) sp.set("colour", filters.colours.join(","));

  const hasMin = filters.minPrice !== null && filters.minPrice > bounds.min;
  const hasMax = filters.maxPrice !== null && filters.maxPrice < bounds.max;
  if (hasMin || hasMax) {
    const lo = filters.minPrice ?? bounds.min;
    const hi = filters.maxPrice ?? bounds.max;
    sp.set("price", `${lo}-${hi}`);
  }

  if (filters.inStockOnly) sp.set("stock", "1");
  if (filters.uses.length > 0) sp.set("use", filters.uses.join(","));
  if (filters.personalisation.length > 0) {
    sp.set("pers", filters.personalisation.join(","));
  }
  if (filters.sort !== "popular") sp.set("sort", filters.sort);
  if (filters.page > 1) sp.set("page", String(filters.page));

  return sp.toString();
}

export function countActiveFilters(
  filters: ShopFilterState,
  bounds: { min: number; max: number },
): number {
  let count = 0;
  if (filters.type) count += 1;
  count += filters.sizes.length;
  count += filters.colours.length;
  const hasMin = filters.minPrice !== null && filters.minPrice > bounds.min;
  const hasMax = filters.maxPrice !== null && filters.maxPrice < bounds.max;
  if (hasMin || hasMax) count += 1;
  if (filters.inStockOnly) count += 1;
  count += filters.uses.length;
  count += filters.personalisation.length;
  return count;
}

export function filterAndSortShopProducts(
  products: readonly ShopProduct[],
  filters: ShopFilterState,
): ShopProduct[] {
  const matched = products.filter((p) => {
    if (filters.type) {
      const types = p.types ?? [p.typeSlug];
      if (!types.includes(filters.type) && p.typeSlug !== filters.type) {
        return false;
      }
    }

    if (filters.sizes.length > 0) {
      if (!p.variants || p.variants.length === 0) return false;
      const hasAnyInStockSize = filters.sizes.some((sz) =>
        p.variants!.some((v) => v.size === sz && v.stock > 0),
      );
      if (!hasAnyInStockSize) return false;
    }

    if (filters.colours.length > 0) {
      const productColours = p.colourKeys ?? [];
      if (!filters.colours.some((c) => productColours.includes(c))) {
        return false;
      }
    }

    if (filters.minPrice !== null || filters.maxPrice !== null) {
      if (p.purchaseEligibility === "quote" || p.price <= 0) return false;
      const rupees = Math.round(p.price / 100);
      if (filters.minPrice !== null && rupees < filters.minPrice) return false;
      if (filters.maxPrice !== null && rupees > filters.maxPrice) return false;
    }

    if (filters.inStockOnly && !isProductInStock(p)) {
      return false;
    }

    if (filters.uses.length > 0) {
      const pUses = p.uses ?? [];
      if (!filters.uses.some((u) => pUses.includes(u))) return false;
    }

    if (filters.personalisation.length > 0) {
      const pPers = p.personalisation ?? [];
      if (!filters.personalisation.some((k) => pPers.includes(k))) return false;
    }

    return true;
  });

  // Sort: out-of-stock products sort last within the same sort rule.
  return [...matched].sort((a, b) => {
    const stockDiff = Number(isProductInStock(b)) - Number(isProductInStock(a));
    if (filters.sort === "popular") {
      if (stockDiff !== 0) return stockDiff;
      return (a.popularRank ?? 999) - (b.popularRank ?? 999);
    }
    if (filters.sort === "price-asc") {
      const pa = a.purchaseEligibility === "quote" ? Number.MAX_SAFE_INTEGER : a.price;
      const pb = b.purchaseEligibility === "quote" ? Number.MAX_SAFE_INTEGER : b.price;
      if (pa !== pb) return pa - pb;
      return stockDiff;
    }
    if (filters.sort === "price-desc") {
      const pa = a.purchaseEligibility === "quote" ? -1 : a.price;
      const pb = b.purchaseEligibility === "quote" ? -1 : b.price;
      if (pa !== pb) return pb - pa;
      return stockDiff;
    }
    // newest
    const da = a.createdAt ? Date.parse(a.createdAt) : 0;
    const db = b.createdAt ? Date.parse(b.createdAt) : 0;
    if (db !== da) return db - da;
    return stockDiff;
  });
}
