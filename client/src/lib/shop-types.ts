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
  price: number;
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

export type PersonaliseRow = {
  id: string;
  name: string;
  number: string;
  size: ShopSize;
};

export type CartProblem =
  | { type: "price_changed"; oldPrice: number }
  | { type: "out_of_stock" }
  | { type: "not_sold" }
  | { type: "not_deliverable" };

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

export type SavedAddress = {
  id: string;
  label: "SCHOOL" | "OFFICE" | "HOME";
  placeName: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
  contactName: string;
  phone: string;
  isDefault?: boolean;
};

export type GstDetails = {
  enabled: boolean;
  gstin: string;
  businessName: string;
};

export const SAMPLE_ADDRESSES: SavedAddress[] = [
  {
    id: "addr_1",
    label: "SCHOOL",
    placeName: "Sunrise Public School",
    line1: "Plot 14, Scheme 54, Vijay Nagar",
    line2: "Near Meghdoot Garden",
    city: "Indore",
    state: "Madhya Pradesh",
    pincode: "452010",
    contactName: "Ravi Sharma",
    phone: "9876543210",
    isDefault: true,
  },
  {
    id: "addr_2",
    label: "HOME",
    placeName: "Ravi Sharma Residence",
    line1: "22, Saket Nagar",
    line2: "Behind City Hospital",
    city: "Indore",
    state: "Madhya Pradesh",
    pincode: "452001",
    contactName: "Ravi Sharma",
    phone: "9876543210",
  },
];

export type PaymentMethodKey = "upi" | "card" | "netbanking" | "cod";

export type CheckoutUser = {
  email: string;
  name: string;
};

export type PlacedOrderStatus = "paid" | "cod" | "confirming" | "failed";

/** Canonical order status aligned with PRD §6A and LLD §12. */
export type CanonicalOrderStatus =
  | "pending_payment"
  | "paid"
  | "processing"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "return_requested"
  | "refunded"
  | "expired";

export type PlacedOrder = {
  id: string;
  status: PlacedOrderStatus;
  createdAt: string;
  user: CheckoutUser;
  address: SavedAddress;
  gst: GstDetails;
  paymentMethod: PaymentMethodKey;
  paymentSubMethod?: string | null;
  paymentRef?: string | null;
  items: CartEntry[];
  totalQty: number;
  itemsMrp: number;
  mrpDiscount: number;
  couponCode: string | null;
  couponAmount: number;
  finalTotal: number;
  isSample?: boolean;
};
