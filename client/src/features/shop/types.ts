export type ShopCategoryKey = "t-shirts" | "trophies" | "furniture";
export type ShopCategorySlug = ShopCategoryKey | "all";

export type ShopColourKey =
  | "blue"
  | "red"
  | "green"
  | "yellow"
  | "ink"
  | "white"
  | "gold"
  | "silver"
  | "brown";

export type ShopPersonalisationKey = "name-number" | "logo-print" | "engraving";

export type ShopTagKey =
  | "name-number"
  | "logo-print"
  | "engraving"
  | "ready-to-ship"
  | "made-to-order"
  | "new";

export type ShopPurchaseEligibility = "online" | "quote";

export type ShopUseTag = "schools" | "academies" | "sports-day" | "events";

export type ShopSize = "S" | "M" | "L" | "XL" | "XXL";

export type ShopSortKey = "popular" | "price-asc" | "price-desc" | "newest";

export type ShopVariant = {
  size: ShopSize;
  stock: number;
  price?: number;
};

export type ShopProduct = {
  id: string;
  slug: string;
  category: ShopCategoryKey;
  categoryLabel: "T-shirt" | "Trophy" | "Furniture";
  typeSlug: string;
  /** Type keys matching the category filter chips (e.g. ["tees", "kids"]). */
  types?: readonly string[];
  name: string;
  spec: string;
  /** Integer selling price in paise (e.g. 54900 = ₹549). */
  price: number;
  /** Optional integer MRP in paise. Red "% off" badge renders ONLY when mrp > price. */
  mrp?: number | null;
  colours: readonly string[];
  /** Named colour keys for filtering on category listing pages. */
  colourKeys?: readonly ShopColourKey[];
  tint: string;
  images: readonly string[];
  tag?: ShopTagKey | null;
  purchaseEligibility: ShopPurchaseEligibility;
  featured?: boolean;
  customisable?: boolean;
  isSamplePrice?: boolean;
  /** Variant stock for sized items (T-shirts). */
  variants?: readonly ShopVariant[];
  /** Total stock for non-sized items (Trophies, Furniture). 0 = out of stock. */
  stock?: number;
  uses?: readonly ShopUseTag[];
  personalisation?: readonly ShopPersonalisationKey[];
  popularRank?: number;
  createdAt?: string;
  /** Only render stars when approvedReviewCount >= 1. */
  approvedRating?: number | null;
  approvedReviewCount?: number;
};

export type ShopTrustItem = {
  id: "cod" | "gst" | "delivery" | "returns";
  title: string;
  line: string;
  todoLabel: string | null;
};

export type ShopBannerSlide = {
  id: string;
  eyebrow: string;
  title: string;
  line: string;
  ctaLabel: string;
  href: string;
  image?: string | null;
  photoPending?: boolean;
  bgTint: string;
  accent: string;
};

export type ShopTypeArch = {
  label: string;
  category: ShopCategoryKey;
  typeSlug: string;
  tint: string;
  image: string;
  isSvg?: boolean;
};

export type ShopTypeChip = {
  value: string;
  label: string;
  image?: string;
  tint: string;
  href?: string;
};

export type ShopCategoryMeta = {
  slug: ShopCategorySlug;
  title: string;
  pluralLabel: string;
  line: string;
  checks: readonly { label: string; todoLabel?: string | null }[];
  showSizeGuideLink?: boolean;
  photo?: string | null;
  photoPending?: boolean;
  typeChips: readonly ShopTypeChip[];
  promo?: {
    eyebrow: string;
    title: string;
    line: string;
    ctaLabel: string;
    href: string;
    kind: "shirt" | "trophy" | "furniture";
  } | null;
  emptyLine: string;
};

export type ShopFilterState = {
  type: string;
  sizes: ShopSize[];
  colours: ShopColourKey[];
  minPrice: number | null; // rupees
  maxPrice: number | null; // rupees
  inStockOnly: boolean;
  uses: ShopUseTag[];
  personalisation: ShopPersonalisationKey[];
  sort: ShopSortKey;
  page: number;
};

export type ShopUseTile = {
  label: string;
  line: string;
  href: string;
  image: string;
  alt: string;
};

export type CartEntry = {
  productId: string;
  slug: string;
  category: ShopCategoryKey;
  name: string;
  image: string;
  price: number;
  size?: ShopSize;
  quantity: number;
};

export type RecentProductEntry = {
  slug: string;
  category: ShopCategoryKey;
  name: string;
  image: string;
  price: number;
  purchaseEligibility: ShopPurchaseEligibility;
};
