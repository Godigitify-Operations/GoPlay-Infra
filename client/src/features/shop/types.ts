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
  types?: readonly string[];
  name: string;
  spec: string;
  /** Integer selling price in paise (e.g. 54900 = ₹549). */
  price: number;
  /** Optional integer MRP in paise. Red "% off" badge renders ONLY when mrp > price. */
  mrp?: number | null;
  colours: readonly string[];
  colourKeys?: readonly ShopColourKey[];
  tint: string;
  images: readonly string[];
  tag?: ShopTagKey | null;
  purchaseEligibility: ShopPurchaseEligibility;
  featured?: boolean;
  customisable?: boolean;
  isSamplePrice?: boolean;
  variants?: readonly ShopVariant[];
  stock?: number;
  uses?: readonly ShopUseTag[];
  personalisation?: readonly ShopPersonalisationKey[];
  popularRank?: number;
  createdAt?: string;
  approvedRating?: number | null;
  approvedReviewCount?: number;
};

export type ShopGalleryImage = {
  src: string;
  label: string;
  alt: string;
};

export type ShopColourOption = {
  key: ShopColourKey;
  name: string;
  hex: string;
  tint: string;
  images: readonly ShopGalleryImage[];
};

export type ShopHighlight = {
  icon: "drop" | "print" | "ruler" | "truck" | "award" | "shield";
  title: string;
  text: string;
  todoLabel?: string | null;
};

export type ShopOverviewBlock = {
  eyebrow: string;
  eyebrowColor: string;
  title: string;
  text: string;
  note?: string | null;
  noteTodo?: string | null;
  chips?: readonly { label: string; todoLabel?: string | null }[];
  image: string;
  imageAlt: string;
  imageBg: string;
};

export type ShopSpecRow = {
  label: string;
  value: string;
  todoLabel?: string | null;
};

export type ShopSizeChartRow = {
  size: ShopSize;
  chest: number;
  length: number;
};

export type ShopCareKey =
  | "wash30"
  | "noBleach"
  | "noIronPrint"
  | "dryShade"
  | "wipeSoft"
  | "keepDry"
  | "noHarshChem"
  | "tightenBolts";

export type ShopFaqItem = {
  q: string;
  a: string;
  todoLabel?: string | null;
};

export type ShopReview = {
  id: string;
  rating: number;
  title: string;
  text: string;
  authorName: string;
  city: string;
  date: string;
  verified: boolean;
};

export type ShopModel3DHotspot = {
  id: string;
  label: string;
  side: "front" | "back";
  xPct: number;
  yPct: number;
};

export type ShopModel3D = {
  kind: "shirt" | "trophy" | "furniture";
  glbUrl?: string | null;
  usdzUrl?: string | null;
  poster?: string | null;
  ar?: boolean;
  hotspots: readonly ShopModel3DHotspot[];
};

export type ShopProductDetail = {
  product: ShopProduct;
  sku: string;
  eyebrow: string;
  typeLabel: string;
  shortDescription: string;
  colourOptions: readonly ShopColourOption[];
  sharedImages: readonly ShopGalleryImage[];
  model3d?: ShopModel3D | null;
  customisationMode: "name_number" | "engraving" | "none";
  highlights: readonly ShopHighlight[];
  overview: readonly ShopOverviewBlock[];
  specs: readonly ShopSpecRow[];
  sizeChart?: readonly ShopSizeChartRow[];
  care: readonly ShopCareKey[];
  faqs: readonly ShopFaqItem[];
  orderedTogether: readonly ShopProduct[];
  relatedProducts: readonly ShopProduct[];
  reviews: readonly ShopReview[];
};

export type PersonaliseRow = {
  id: string;
  name: string;
  number: string;
  size: ShopSize;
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
  minPrice: number | null;
  maxPrice: number | null;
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

export type CartProblem =
  | { type: "price_changed"; oldPrice: number }
  | { type: "out_of_stock" }
  | { type: "not_sold" }
  | { type: "not_deliverable" };

export type PublicCoupon = {
  code: string;
  rule: string;
  percentOff: number;
  minTotalPaise: number;
};

export type CartEntry = {
  id?: string;
  productId: string;
  slug: string;
  category: ShopCategoryKey;
  categoryLabel?: "T-shirt" | "Trophy" | "Furniture";
  typeSlug?: string;
  name: string;
  image: string;
  tint?: string;
  price: number;
  mrp?: number | null;
  size?: ShopSize;
  colour?: string;
  colourHex?: string;
  stockLeft?: number;
  personalisationNote?: string;
  personalisationRows?: readonly PersonaliseRow[];
  logoFileName?: string | null;
  engravingText?: string | null;
  problem?: CartProblem | null;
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
