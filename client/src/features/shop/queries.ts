import { SAMPLE_PUBLIC_COUPONS } from "@/lib/shop-coupons";

import type {
  ShopBannerSlide,
  ShopCategoryMeta,
  ShopCategorySlug,
  ShopColourKey,
  ShopColourOption,
  ShopGalleryImage,
  ShopProduct,
  ShopProductDetail,
  ShopSizeChartRow,
  ShopTrustItem,
  ShopTypeArch,
  ShopUseTile,
} from "./types";

type ShopItem = { slug: string; name: string; image: string; sizes: string[] };
type ShopCategory = {
  slug: string;
  name: string;
  image: string;
  items: ShopItem[];
};

const sizes = ["S", "M", "L", "XL"];

// Legacy category stubs kept until Item detail pages move to the API.
const categories: ShopCategory[] = [
  {
    slug: "t-shirts",
    name: "T-shirts",
    image: "/images/shop/tshirt-blue.webp",
    items: [
      {
        slug: "team-t-shirt-blue",
        name: "Team T-shirt, blue",
        image: "/images/shop/tshirt-blue.webp",
        sizes,
      },
      {
        slug: "team-t-shirt-red",
        name: "Team T-shirt, red",
        image: "/images/shop/tshirt-red.webp",
        sizes,
      },
      {
        slug: "team-t-shirt-green",
        name: "Team T-shirt, green",
        image: "/images/shop/tshirt-green.webp",
        sizes,
      },
    ],
  },
  {
    slug: "trophies",
    name: "Trophies",
    image: "/images/shop/trophy-cup.webp",
    items: [
      {
        slug: "winner-trophy",
        name: "Winner trophy",
        image: "/images/shop/trophy-cup.webp",
        sizes: [],
      },
    ],
  },
];

// Category header, chips & promo copy (from admin later).
export const shopCategoriesMeta: Record<ShopCategorySlug, ShopCategoryMeta> = {
  "t-shirts": {
    slug: "t-shirts",
    title: "T-shirts",
    pluralLabel: "T-shirts",
    line: "Jerseys, tees and polos for teams and schools. Add a name and number to every shirt, or your logo on the chest.",
    checks: [
      { label: "Sizes S to XXL and kids" },
      { label: "Cash on delivery" },
    ],
    showSizeGuideLink: true,
    photo: "/images/shop/tshirt-navy-hung.webp",
    typeChips: [
      { value: "", label: "All T-shirts", tint: "#F1F4F8" },
      {
        value: "jerseys",
        label: "Jerseys",
        image: "/images/shop/tshirt-blue.webp",
        tint: "#EAF0FF",
      },
      {
        value: "tees",
        label: "Tees",
        image: "/images/shop/tshirt-green.webp",
        tint: "#E8F6E6",
      },
      {
        value: "polos",
        label: "Polos",
        image: "/images/shop/tshirt-navy.webp",
        tint: "#ECEFF4",
      },
      {
        value: "kids",
        label: "Kids",
        image: "/images/shop/tshirt-red.webp",
        tint: "#FFF6D6",
      },
    ],
    promo: {
      eyebrow: "FOR TEAMS",
      title: "Names and numbers on every shirt.",
      line: "One order, a different name on each piece. Fill a simple list on the product page.",
      ctaLabel: "Big order? Bulk quote",
      href: "#bulk",
      kind: "shirt",
    },
    emptyLine:
      "Try removing a filter, or ask us — we can make most shirts to order.",
  },
  trophies: {
    slug: "trophies",
    title: "Trophies",
    pluralLabel: "Trophies",
    line: "Cups, medals and plaques, engraved with your words. For sports day, finals and prize day.",
    checks: [
      { label: "Engraving on every piece" },
      { label: "Cash on delivery" },
    ],
    photo: "/images/shop/trophy-cup.webp",
    typeChips: [
      { value: "", label: "All trophies", tint: "#F1F4F8" },
      {
        value: "cups",
        label: "Cups",
        image: "/images/shop/trophy-cup.webp",
        tint: "#FFF6D6",
      },
      {
        value: "medals",
        label: "Medals",
        image: "/images/shop/sports-medal.webp",
        tint: "#EEF3FA",
      },
      {
        value: "plaques",
        label: "Plaques",
        image: "/images/shop/award-plaque.webp",
        tint: "#F4EDE2",
      },
      {
        value: "stars",
        label: "Stars",
        image: "/images/shop/trophy-star.webp",
        tint: "#FFF6D6",
      },
    ],
    promo: {
      eyebrow: "SPORTS DAY",
      title: "Your words on every trophy.",
      line: "Share school names, dates and winners — we engrave every cup, medal and plaque before shipping.",
      ctaLabel: "Big order? Bulk quote",
      href: "#bulk",
      kind: "trophy",
    },
    emptyLine:
      "Try removing a filter, or ask us — we can source custom awards for your event.",
  },
  furniture: {
    slug: "furniture",
    title: "Furniture",
    pluralLabel: "Furniture",
    line: "Desks, chairs and benches for classrooms and campuses. Ready-to-ship pieces here; big orders get a quote.",
    checks: [
      { label: "Steel frames" },
      { label: "Cash on delivery", todoLabel: "TODO confirm" },
    ],
    photo: "/images/shop/furniture-banner.webp",
    typeChips: [
      { value: "", label: "All furniture", tint: "#F1F4F8" },
      {
        value: "desks",
        label: "Desks",
        image: "/images/shop/student-desk.webp",
        tint: "#E8F6E6",
      },
      {
        value: "chairs",
        label: "Chairs",
        image: "/images/shop/kids-chair.webp",
        tint: "#EAF0FF",
      },
      {
        value: "benches",
        label: "Benches",
        image: "/images/services/outdoor-bench.webp",
        tint: "#F5EEE3",
      },
    ],
    promo: {
      eyebrow: "CAMPUSES",
      title: "Fitting out a classroom?",
      line: "Get desks, chairs and benches across classrooms in one quote with delivery scheduled together.",
      ctaLabel: "Big order? Bulk quote",
      href: "#bulk",
      kind: "furniture",
    },
    emptyLine:
      "Try removing a filter, or ask us for custom sizes and classroom batches.",
  },
  all: {
    slug: "all",
    title: "All products",
    pluralLabel: "products",
    line: "Everything in the GoPlay Shop.",
    checks: [{ label: "Cash on delivery" }],
    photo: null,
    typeChips: [
      {
        value: "t-shirts",
        label: "T-shirts",
        image: "/images/shop/tshirt-blue.webp",
        tint: "#EAF0FF",
        href: "/shop/t-shirts",
      },
      {
        value: "trophies",
        label: "Trophies",
        image: "/images/shop/trophy-cup.webp",
        tint: "#FFF6D6",
        href: "/shop/trophies",
      },
      {
        value: "furniture",
        label: "Furniture",
        image: "/images/shop/student-desk.webp",
        tint: "#E8F6E6",
        href: "/shop/furniture",
      },
    ],
    promo: {
      eyebrow: "FOR TEAMS",
      title: "Names and numbers on every shirt.",
      line: "One order, a different name on each piece. Fill a simple list on the product page.",
      ctaLabel: "Big order? Bulk quote",
      href: "#bulk",
      kind: "shirt",
    },
    emptyLine:
      "Try removing a filter, or ask us — we can help you find what your ground or team needs.",
  },
};

const shopBannerSlides: readonly ShopBannerSlide[] = [
  {
    id: "team-kits",
    eyebrow: "TEAM KITS",
    title: "Every shirt, its own name.",
    line: "Jerseys, tees and polos with a name and number on each piece.",
    ctaLabel: "Shop jerseys",
    href: "/shop/t-shirts",
    image: "/images/home/football-after.jpg",
    bgTint: "#0B1626",
    accent: "#FFCC0D",
  },
  {
    id: "sports-day",
    eyebrow: "SPORTS DAY",
    title: "Medals and cups, engraved for you.",
    line: "Pick a trophy, type the words, we engrave and ship it.",
    ctaLabel: "Shop trophies",
    href: "/shop/trophies",
    image: "/images/products/trophies.webp",
    bgTint: "#1C1810",
    accent: "#FFCC0D",
  },
  {
    id: "classrooms",
    eyebrow: "CLASSROOMS",
    title: "Desks and benches that last.",
    line: "Steel frames and solid tops for daily school use.",
    ctaLabel: "Shop furniture",
    href: "/shop/furniture",
    image: "/images/shop/furniture-banner.webp",
    bgTint: "#123026",
    accent: "#FFCC0D",
  },
];

const shopTrustItems: readonly ShopTrustItem[] = [
  {
    id: "cod",
    title: "Cash on delivery",
    line: "or pay online, securely",
    todoLabel: null,
  },
  {
    id: "gst",
    title: "GST invoice",
    line: "on your order page",
    todoLabel: "TODO",
  },
  {
    id: "delivery",
    title: "Delivery across India",
    line: "cost shown at checkout",
    todoLabel: "TODO",
  },
  {
    id: "returns",
    title: "Easy returns",
    line: "on plain items",
    todoLabel: "TODO policy",
  },
];

const shopTypeArches: readonly ShopTypeArch[] = [
  {
    label: "Jerseys",
    category: "t-shirts",
    typeSlug: "jerseys",
    tint: "#EAF0FF",
    image: "/images/shop/tshirt-blue.webp",
  },
  {
    label: "Tees",
    category: "t-shirts",
    typeSlug: "tees",
    tint: "#E8F6E6",
    image: "/images/shop/tshirt-green.webp",
  },
  {
    label: "Polos",
    category: "t-shirts",
    typeSlug: "polos",
    tint: "#ECEFF4",
    image: "/images/shop/tshirt-navy.webp",
  },
  {
    label: "Kids tees",
    category: "t-shirts",
    typeSlug: "kids",
    tint: "#FFF6D6",
    image: "/images/shop/tshirt-red.webp",
  },
  {
    label: "Cups",
    category: "trophies",
    typeSlug: "cups",
    tint: "#FFF6D6",
    image: "/images/shop/trophy-cup.webp",
  },
  {
    label: "Medals",
    category: "trophies",
    typeSlug: "medals",
    tint: "#EEF3FA",
    image: "/images/shop/sports-medal.webp",
  },
  {
    label: "Plaques",
    category: "trophies",
    typeSlug: "plaques",
    tint: "#F4EDE2",
    image: "/images/shop/award-plaque.webp",
  },
  {
    label: "Desks",
    category: "furniture",
    typeSlug: "desks",
    tint: "#E8F6E6",
    image: "/images/shop/student-desk.webp",
  },
  {
    label: "Chairs",
    category: "furniture",
    typeSlug: "chairs",
    tint: "#EAF0FF",
    image: "/images/shop/kids-chair.webp",
  },
  {
    label: "Benches",
    category: "furniture",
    typeSlug: "benches",
    tint: "#F5EEE3",
    image: "/images/services/outdoor-bench.webp",
  },
];

const shopUseTiles: readonly ShopUseTile[] = [
  {
    label: "For schools",
    line: "Sports day kits, medals and classroom desks.",
    href: "/shop/all?use=schools",
    image: "/images/home/football-after.jpg",
    alt: "School children playing football on a turf ground",
  },
  {
    label: "For academies and clubs",
    line: "Match jerseys with names and numbers.",
    href: "/shop/all?use=academies",
    image: "/images/home/basketball-after.jpg",
    alt: "Players on an outdoor basketball court",
  },
  {
    label: "For sports day",
    line: "Medals, cups and house-colour tees.",
    href: "/shop/all?use=sports-day",
    image: "/images/catalogue/athletics.jpg",
    alt: "Athletes running on a red athletics track",
  },
  {
    label: "For events and prizes",
    line: "Engraved trophies and plaques.",
    href: "/shop/all?use=events",
    image: "/images/products/trophies.webp",
    alt: "Trophies and awards on display",
  },
];

// Sample catalogue (prices in paise are design samples until the API is live).
// Includes all 8 T-shirts, 4 Trophies and 3 Furniture items from the v3 specs.
const shopProducts: readonly ShopProduct[] = [
  {
    id: "sp-1",
    slug: "dry-fit-team-jersey",
    category: "t-shirts",
    categoryLabel: "T-shirt",
    typeSlug: "jerseys",
    types: ["jerseys"],
    name: "Dry-fit team jersey",
    spec: "Light, quick-dry polyester",
    price: 54900,
    mrp: null,
    colours: ["#0033B8", "#E6222E", "#1B9800", "#142438"],
    colourKeys: ["blue", "red", "green", "ink"],
    tint: "#EEF3FD",
    images: ["/images/shop/tshirt-blue.webp", "/images/shop/tshirt-blue-folded.webp"],
    tag: "name-number",
    purchaseEligibility: "online",
    featured: true,
    customisable: true,
    isSamplePrice: true,
    popularRank: 1,
    createdAt: "2026-12-10T00:00:00Z",
    variants: [
      { size: "S", stock: 12 },
      { size: "M", stock: 18 },
      { size: "L", stock: 10 },
      { size: "XL", stock: 4 },
      { size: "XXL", stock: 0 },
    ],
    uses: ["schools", "academies", "sports-day"],
    personalisation: ["name-number"],
  },
  {
    id: "sp-2",
    slug: "cotton-training-tee",
    category: "t-shirts",
    categoryLabel: "T-shirt",
    typeSlug: "tees",
    types: ["tees"],
    name: "Cotton training tee",
    spec: "Soft cotton, everyday wear",
    price: 34900,
    mrp: 44900,
    colours: ["#1B9800", "#142438", "#FFFFFF"],
    colourKeys: ["green", "ink", "white"],
    tint: "#E8F6E6",
    images: ["/images/shop/tshirt-green.webp", "/images/shop/tshirt-green-folded.webp"],
    tag: "ready-to-ship",
    purchaseEligibility: "online",
    featured: true,
    isSamplePrice: true,
    popularRank: 2,
    createdAt: "2026-12-08T00:00:00Z",
    variants: [
      { size: "S", stock: 8 },
      { size: "M", stock: 15 },
      { size: "L", stock: 12 },
      { size: "XL", stock: 6 },
      { size: "XXL", stock: 3 },
    ],
    uses: ["schools", "sports-day"],
    personalisation: [],
  },
  {
    id: "sp-13",
    slug: "house-colour-tee",
    category: "t-shirts",
    categoryLabel: "T-shirt",
    typeSlug: "tees",
    types: ["tees"],
    name: "House colour tee",
    spec: "Four house colours for sports day",
    price: 29900,
    mrp: null,
    colours: ["#E6222E", "#0033B8", "#1B9800", "#FFCC0D"],
    colourKeys: ["red", "blue", "green", "yellow"],
    tint: "#FDECEC",
    images: ["/images/shop/tshirt-red.webp", "/images/shop/tshirt-red-folded.webp"],
    tag: "ready-to-ship",
    purchaseEligibility: "online",
    featured: false,
    isSamplePrice: true,
    popularRank: 3,
    createdAt: "2026-12-06T00:00:00Z",
    variants: [
      { size: "S", stock: 20 },
      { size: "M", stock: 24 },
      { size: "L", stock: 18 },
      { size: "XL", stock: 10 },
      { size: "XXL", stock: 4 },
    ],
    uses: ["schools", "sports-day"],
    personalisation: [],
  },
  {
    id: "sp-6",
    slug: "coach-polo",
    category: "t-shirts",
    categoryLabel: "T-shirt",
    typeSlug: "polos",
    types: ["polos"],
    name: "Coach polo",
    spec: "Collar polo, logo on chest",
    price: 64900,
    mrp: null,
    colours: ["#142438", "#0033B8"],
    colourKeys: ["ink", "blue"],
    tint: "#ECEFF4",
    images: ["/images/shop/tshirt-navy.webp", "/images/shop/tshirt-navy-hung.webp"],
    tag: "logo-print",
    purchaseEligibility: "online",
    featured: true,
    customisable: true,
    isSamplePrice: true,
    popularRank: 4,
    createdAt: "2026-12-04T00:00:00Z",
    variants: [
      { size: "S", stock: 5 },
      { size: "M", stock: 9 },
      { size: "L", stock: 7 },
      { size: "XL", stock: 4 },
      { size: "XXL", stock: 2 },
    ],
    uses: ["academies", "schools", "events"],
    personalisation: ["logo-print"],
  },
  {
    id: "sp-9",
    slug: "full-sleeve-match-jersey",
    category: "t-shirts",
    categoryLabel: "T-shirt",
    typeSlug: "jerseys",
    types: ["jerseys"],
    name: "Full-sleeve match jersey",
    spec: "For cool mornings and cricket",
    price: 69900,
    mrp: 89900,
    colours: ["#E6222E", "#142438"],
    colourKeys: ["red", "ink"],
    tint: "#FDECEC",
    images: ["/images/shop/tshirt-fullsleeve-red.webp", "/images/shop/tshirt-red-folded.webp"],
    tag: "name-number",
    purchaseEligibility: "online",
    featured: true,
    customisable: true,
    isSamplePrice: true,
    popularRank: 5,
    createdAt: "2026-12-12T00:00:00Z",
    variants: [
      { size: "S", stock: 6 },
      { size: "M", stock: 12 },
      { size: "L", stock: 8 },
      { size: "XL", stock: 5 },
      { size: "XXL", stock: 0 },
    ],
    uses: ["academies", "schools"],
    personalisation: ["name-number"],
  },
  {
    id: "sp-7",
    slug: "kids-sports-tee",
    category: "t-shirts",
    categoryLabel: "T-shirt",
    typeSlug: "kids",
    types: ["tees", "kids"],
    name: "Kids sports tee",
    spec: "Soft polyester, ages 4–14",
    price: 29900,
    mrp: null,
    colours: ["#FFCC0D", "#0033B8", "#E6222E"],
    colourKeys: ["yellow", "blue", "red"],
    tint: "#FFF6D6",
    images: ["/images/shop/tshirt-yellow.webp", "/images/shop/tshirt-red.webp"],
    tag: "name-number",
    purchaseEligibility: "online",
    featured: true,
    customisable: true,
    isSamplePrice: true,
    popularRank: 6,
    createdAt: "2026-12-09T00:00:00Z",
    variants: [
      { size: "S", stock: 16 },
      { size: "M", stock: 14 },
      { size: "L", stock: 10 },
      { size: "XL", stock: 0 },
      { size: "XXL", stock: 0 },
    ],
    uses: ["schools", "sports-day"],
    personalisation: ["name-number"],
  },
  {
    id: "sp-14",
    slug: "kids-school-polo",
    category: "t-shirts",
    categoryLabel: "T-shirt",
    typeSlug: "kids",
    types: ["polos", "kids"],
    name: "Kids school polo",
    spec: "Collar polo for school events",
    price: 39900,
    mrp: null,
    colours: ["#FFFFFF", "#0033B8"],
    colourKeys: ["white", "blue"],
    tint: "#F4F6FA",
    images: ["/images/shop/tshirt-white-polo.webp", "/images/shop/tshirt-navy.webp"],
    tag: "logo-print",
    purchaseEligibility: "online",
    featured: false,
    customisable: true,
    isSamplePrice: true,
    popularRank: 7,
    createdAt: "2026-12-11T00:00:00Z",
    variants: [
      { size: "S", stock: 14 },
      { size: "M", stock: 10 },
      { size: "L", stock: 8 },
      { size: "XL", stock: 3 },
      { size: "XXL", stock: 0 },
    ],
    uses: ["schools", "events"],
    personalisation: ["logo-print"],
  },
  {
    id: "sp-15",
    slug: "raglan-training-tee",
    category: "t-shirts",
    categoryLabel: "T-shirt",
    typeSlug: "tees",
    types: ["tees"],
    name: "Raglan training tee",
    spec: "Two-tone sleeves, breathable",
    price: 44900,
    mrp: null,
    colours: ["#142438", "#0033B8"],
    colourKeys: ["ink", "blue"],
    tint: "#F1F3F6",
    images: ["/images/shop/tshirt-navy.webp"],
    tag: "new",
    purchaseEligibility: "online",
    featured: false,
    isSamplePrice: true,
    popularRank: 8,
    createdAt: "2026-12-20T00:00:00Z",
    variants: [
      { size: "S", stock: 0 },
      { size: "M", stock: 0 },
      { size: "L", stock: 0 },
      { size: "XL", stock: 0 },
      { size: "XXL", stock: 0 },
    ],
    uses: ["academies", "schools"],
    personalisation: [],
  },
  {
    id: "sp-3",
    slug: "classic-cup-trophy",
    category: "trophies",
    categoryLabel: "Trophy",
    typeSlug: "cups",
    types: ["cups"],
    name: "Classic cup trophy",
    spec: "Metal cup on a wooden base",
    price: 89900,
    mrp: null,
    colours: ["#D4AF37", "#94A3B8", "#92400E"],
    colourKeys: ["yellow", "white", "ink"],
    tint: "#FFF6D6",
    images: ["/images/shop/trophy-cup.webp"],
    tag: "engraving",
    purchaseEligibility: "online",
    featured: true,
    customisable: true,
    isSamplePrice: true,
    popularRank: 3,
    createdAt: "2026-12-07T00:00:00Z",
    stock: 20,
    uses: ["schools", "sports-day", "events"],
    personalisation: ["engraving"],
  },
  {
    id: "sp-5",
    slug: "sports-day-medal",
    category: "trophies",
    categoryLabel: "Trophy",
    typeSlug: "medals",
    types: ["medals"],
    name: "Sports day medal",
    spec: "Ribbon in school colours",
    price: 14900,
    mrp: 19900,
    colours: ["#D4AF37", "#CBD5E1", "#B45309"],
    colourKeys: ["yellow", "white"],
    tint: "#EEF3FA",
    images: ["/images/shop/sports-medal.webp"],
    tag: "engraving",
    purchaseEligibility: "online",
    featured: true,
    customisable: true,
    isSamplePrice: true,
    popularRank: 4,
    createdAt: "2026-12-05T00:00:00Z",
    stock: 80,
    uses: ["schools", "sports-day", "events"],
    personalisation: ["engraving"],
  },
  {
    id: "sp-10",
    slug: "star-trophy",
    category: "trophies",
    categoryLabel: "Trophy",
    typeSlug: "stars",
    types: ["stars", "cups"],
    name: "Star trophy",
    spec: "Gold star on a black base",
    price: 74900,
    mrp: null,
    colours: ["#D4AF37", "#142438"],
    colourKeys: ["yellow", "ink"],
    tint: "#FFF6D6",
    images: ["/images/shop/trophy-star.webp"],
    tag: "engraving",
    purchaseEligibility: "online",
    featured: true,
    customisable: true,
    isSamplePrice: true,
    popularRank: 5,
    createdAt: "2026-12-03T00:00:00Z",
    stock: 12,
    uses: ["events", "sports-day"],
    personalisation: ["engraving"],
  },
  {
    id: "sp-11",
    slug: "best-player-plaque",
    category: "trophies",
    categoryLabel: "Trophy",
    typeSlug: "plaques",
    types: ["plaques"],
    name: "Best player plaque",
    spec: "Wall or desk award plaque",
    price: 69900,
    mrp: null,
    colours: ["#94A3B8"],
    colourKeys: ["white", "ink"],
    tint: "#EEF2F6",
    images: ["/images/shop/award-plaque.webp"],
    tag: "engraving",
    purchaseEligibility: "online",
    featured: false,
    isSamplePrice: true,
    popularRank: 9,
    createdAt: "2026-12-01T00:00:00Z",
    stock: 0,
    uses: ["events"],
    personalisation: ["engraving"],
  },
  {
    id: "sp-4",
    slug: "student-desk-and-bench",
    category: "furniture",
    categoryLabel: "Furniture",
    typeSlug: "desks",
    types: ["desks"],
    name: "Student desk and bench",
    spec: "Steel frame, two-seater",
    price: 449900,
    mrp: null,
    colours: ["#1B9800", "#0033B8"],
    colourKeys: ["green", "blue"],
    tint: "#E8F6E6",
    images: ["/images/shop/student-desk.webp"],
    tag: "ready-to-ship",
    purchaseEligibility: "online",
    featured: true,
    isSamplePrice: true,
    popularRank: 4,
    createdAt: "2026-12-02T00:00:00Z",
    stock: 14,
    uses: ["schools"],
    personalisation: [],
  },
  {
    id: "sp-8",
    slug: "kids-classroom-chair",
    category: "furniture",
    categoryLabel: "Furniture",
    typeSlug: "chairs",
    types: ["chairs"],
    name: "Kids classroom chair",
    spec: "Moulded seat, steel legs",
    price: 129900,
    mrp: null,
    colours: ["#0033B8", "#1B9800", "#E6222E"],
    colourKeys: ["blue", "green", "red"],
    tint: "#EAF0FF",
    images: ["/images/shop/kids-chair.webp"],
    tag: "ready-to-ship",
    purchaseEligibility: "online",
    featured: true,
    isSamplePrice: true,
    popularRank: 6,
    createdAt: "2026-12-02T00:00:00Z",
    stock: 24,
    uses: ["schools"],
    personalisation: [],
  },
  {
    id: "sp-12",
    slug: "outdoor-garden-bench",
    category: "furniture",
    categoryLabel: "Furniture",
    typeSlug: "benches",
    types: ["benches"],
    name: "Outdoor garden bench",
    spec: "Weather-ready frame and slats",
    price: 0,
    mrp: null,
    colours: ["#92400E", "#142438"],
    colourKeys: ["ink"],
    tint: "#F5EEE3",
    images: ["/images/services/outdoor-bench.webp"],
    tag: "made-to-order",
    purchaseEligibility: "quote",
    featured: false,
    isSamplePrice: true,
    popularRank: 10,
    createdAt: "2026-11-30T00:00:00Z",
    uses: ["schools", "events"],
    personalisation: [],
  },
];

export async function getShopHomeData() {
  return {
    slides: shopBannerSlides,
    trustItems: shopTrustItems,
    typeArches: shopTypeArches,
    useTiles: shopUseTiles,
    products: shopProducts,
  };
}

export async function getCartPageData() {
  const recommendedSlugs = [
    "kids-sports-tee",
    "sports-day-medal",
    "classic-cup-trophy",
    "coach-polo",
  ];
  const recommended = recommendedSlugs
    .map((slug) => shopProducts.find((p) => p.slug === slug))
    .filter((p): p is ShopProduct => Boolean(p));

  return { recommended, publicCoupons: SAMPLE_PUBLIC_COUPONS };
}

export function isValidShopCategorySlug(
  slug: string,
): slug is ShopCategorySlug {
  return slug in shopCategoriesMeta;
}

export async function getShopCategoryPageData(slug: string) {
  if (!isValidShopCategorySlug(slug)) return null;
  const meta = shopCategoriesMeta[slug];
  const products =
    slug === "all"
      ? shopProducts
      : shopProducts.filter((product) => product.category === slug);
  return { meta, products };
}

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

const COLOUR_META: Record<
  ShopColourKey,
  { name: string; hex: string; tint: string; primary: string; back: string }
> = {
  blue: {
    name: "Royal blue",
    hex: "#0033B8",
    tint: "#EEF3FD",
    primary: "/images/shop/tshirt-blue.webp",
    back: "/images/shop/tshirt-blue-folded.webp",
  },
  red: {
    name: "Red",
    hex: "#E6222E",
    tint: "#FDECEC",
    primary: "/images/shop/tshirt-red.webp",
    back: "/images/shop/tshirt-red-folded.webp",
  },
  green: {
    name: "Green",
    hex: "#1B9800",
    tint: "#E8F6E6",
    primary: "/images/shop/tshirt-green.webp",
    back: "/images/shop/tshirt-green-folded.webp",
  },
  yellow: {
    name: "Yellow",
    hex: "#FFCC0D",
    tint: "#FFF6D6",
    primary: "/images/shop/tshirt-red.webp",
    back: "/images/shop/tshirt-red-folded.webp",
  },
  ink: {
    name: "Ink",
    hex: "#142438",
    tint: "#ECEFF4",
    primary: "/images/shop/tshirt-navy.webp",
    back: "/images/shop/tshirt-navy-hung.webp",
  },
  white: {
    name: "White",
    hex: "#FFFFFF",
    tint: "#F5F7FA",
    primary: "/images/shop/tshirt-navy.webp",
    back: "/images/shop/tshirt-navy-hung.webp",
  },
  gold: {
    name: "Gold",
    hex: "#D4AF37",
    tint: "#FFF6D6",
    primary: "/images/shop/trophy-cup.webp",
    back: "/images/shop/trophy-star.webp",
  },
  silver: {
    name: "Silver",
    hex: "#94A3B8",
    tint: "#EEF2F6",
    primary: "/images/shop/sports-medal.webp",
    back: "/images/shop/award-plaque.webp",
  },
  brown: {
    name: "Wood",
    hex: "#92400E",
    tint: "#F5EEE3",
    primary: "/images/shop/student-desk.webp",
    back: "/images/services/outdoor-bench.webp",
  },
};

const TSHIRT_SIZE_CHART: readonly ShopSizeChartRow[] = [
  { size: "S", chest: 36, length: 26 },
  { size: "M", chest: 38, length: 27 },
  { size: "L", chest: 40, length: 28 },
  { size: "XL", chest: 42, length: 29 },
  { size: "XXL", chest: 44, length: 30 },
];

export function getAllShopProductParams(): { category: string; item: string }[] {
  return shopProducts.map((p) => ({
    category: p.category,
    item: p.slug,
  }));
}

export async function getShopProductDetail(
  categorySlug: string,
  itemSlug: string,
): Promise<ShopProductDetail | null> {
  const product = shopProducts.find(
    (p) => p.category === categorySlug && p.slug === itemSlug,
  );
  if (!product) return null;

  const isShirt = product.category === "t-shirts";
  const isTrophy = product.category === "trophies";
  const typeLabel =
    product.typeSlug.charAt(0).toUpperCase() + product.typeSlug.slice(1);
  const colourKeys =
    product.colourKeys && product.colourKeys.length > 0
      ? product.colourKeys
      : (["blue"] as ShopColourKey[]);

  const colourOptions: ShopColourOption[] = colourKeys.map((key) => {
    const meta = COLOUR_META[key] ?? COLOUR_META.blue;
    if (isShirt) {
      return {
        key,
        name: meta.name,
        hex: meta.hex,
        tint: meta.tint,
        images: [
          {
            src: meta.primary,
            label: "Front",
            alt: `${product.name} in ${meta.name}, front view`,
          },
          {
            src: meta.back,
            label: "Back / folded",
            alt: `${product.name} in ${meta.name}, folded view`,
          },
          {
            src: "/images/shop/tshirt-navy-hung.webp",
            label: "Detail",
            alt: `${product.name} fabric and stitching detail`,
          },
        ],
      };
    }
    const baseSrc = product.images[0] ?? meta.primary;
    return {
      key,
      name: meta.name,
      hex: meta.hex,
      tint: product.tint,
      images: [
        {
          src: baseSrc,
          label: "Front",
          alt: `${product.name} in ${meta.name}`,
        },
        {
          src: product.images[1] ?? baseSrc,
          label: "Detail",
          alt: `${product.name} close-up view`,
        },
      ],
    };
  });

  const sharedImages: ShopGalleryImage[] = isShirt
    ? [
        {
          src: "/images/shop/tshirt-navy-hung.webp",
          label: "On the rail",
          alt: "Team jerseys hanging on a rail",
        },
        {
          src: "/images/home/football-after.jpg",
          label: "In a match",
          alt: "Players wearing team jerseys during a match",
        },
      ]
    : isTrophy
      ? [
          {
            src: "/images/catalogue/athletics.jpg",
            label: "Sports day",
            alt: "Athletes competing on a sports day track",
          },
        ]
      : [
          {
            src: "/images/services/outdoor-bench.webp",
            label: "Campus view",
            alt: "Outdoor campus seating",
          },
        ];

  const customisationMode = isShirt
    ? "name_number"
    : isTrophy
      ? "engraving"
      : "none";

  const colourNames = colourOptions.map((c) => c.name).join(", ");
  const skuPrefix = isShirt ? "GP-TS" : isTrophy ? "GP-TR" : "GP-FR";
  const sku = `${skuPrefix}-${product.typeSlug.slice(0, 3).toUpperCase()}-${product.id.replace("sp-", "").padStart(2, "0")}`;

  const orderedTogetherSlugs = isShirt
    ? ["sports-day-medal", "classic-cup-trophy"]
    : isTrophy
      ? ["house-colour-tee", "dry-fit-team-jersey"]
      : ["kids-classroom-chair", "student-desk-and-bench"];

  const orderedTogether = [
    product,
    ...orderedTogetherSlugs
      .filter((s) => s !== product.slug)
      .map((s) => shopProducts.find((p) => p.slug === s))
      .filter((p): p is ShopProduct => Boolean(p))
      .slice(0, 2),
  ];

  const relatedProducts = shopProducts
    .filter((p) => p.category === product.category && p.slug !== product.slug)
    .sort((a, b) => (a.popularRank ?? 99) - (b.popularRank ?? 99))
    .slice(0, 4);

  if (isShirt) {
    return {
      product,
      sku,
      eyebrow: `${product.categoryLabel.toUpperCase()} · ${typeLabel.toUpperCase()}`,
      typeLabel,
      shortDescription:
        "Light, quick-dry polyester match jersey with a V-neck. Put a different name and number on every shirt.",
      colourOptions,
      sharedImages,
      model3d: {
        kind: "shirt",
        glbUrl: null,
        usdzUrl: null,
        poster: colourOptions[0]?.images[0]?.src ?? product.images[0] ?? null,
        ar: false,
        hotspots: [
          {
            id: "logo",
            label: "Your logo here",
            side: "front",
            xPct: 62,
            yPct: 37,
          },
          {
            id: "back",
            label: "Name + number",
            side: "back",
            xPct: 50,
            yPct: 52,
          },
        ],
      },
      customisationMode,
      highlights: [
        {
          icon: "drop",
          title: "Quick-dry fabric",
          text: "Polyester mesh that dries fast.",
          todoLabel: "TODO GSM",
        },
        {
          icon: "print",
          title: "Name + number print",
          text: "Each shirt can carry its own name and number.",
        },
        {
          icon: "ruler",
          title: "Sizes S to XXL",
          text: "Kids sizes on the kids version. See the size guide.",
        },
        {
          icon: "truck",
          title: "Ready to ship",
          text: "Plain shirts ship from stock. Printed ones are made to order.",
        },
      ],
      overview: [
        {
          eyebrow: "FABRIC",
          eyebrowColor: "#1B9800",
          title: "Stays light when the match gets hot.",
          text: "A breathable polyester mesh that lets sweat out and dries quickly between games. Soft seams, so it does not rub on long practice days.",
          note: "Fabric weight and blend",
          noteTodo: "TODO confirm",
          image: "/images/shop/tshirt-navy-hung.webp",
          imageAlt: "Row of team jerseys hanging on a rail",
          imageBg: "#F3F5F8",
        },
        {
          eyebrow: "PERSONALISE",
          eyebrowColor: "#5A4FCF",
          title: "One name and number for every player.",
          text: "Fill one row per shirt: name, number and size. Add your logo once and it goes on every chest. We check the list with you before printing.",
          chips: [
            { label: "Name up to 12 letters" },
            { label: "Numbers 0–99" },
            { label: "Print method", todoLabel: "TODO" },
          ],
          image: colourOptions[0]?.images[0]?.src ?? "/images/shop/tshirt-blue.webp",
          imageAlt: "Back of jersey with printed player name and number",
          imageBg: colourOptions[0]?.tint ?? "#EEF3FD",
        },
      ],
      specs: [
        { label: "Fabric", value: "100% polyester mesh", todoLabel: "TODO confirm" },
        { label: "Weight", value: "", todoLabel: "TODO GSM" },
        { label: "Fit", value: "Regular" },
        { label: "Neck", value: "V-neck" },
        { label: "Sleeve", value: product.slug.includes("full-sleeve") ? "Full sleeve" : "Short sleeve" },
        { label: "Print", value: "Name and number on back, logo on chest", todoLabel: "TODO method" },
        { label: "Sizes", value: "S, M, L, XL, XXL" },
        { label: "Colours", value: colourNames },
        { label: "Pack contains", value: "1 jersey" },
        { label: "HSN code", value: "", todoLabel: "TODO" },
        { label: "Country of origin", value: "India", todoLabel: "TODO confirm" },
        { label: "Sold by", value: "GoPlay Infra", todoLabel: "TODO legal name & address" },
      ],
      sizeChart: TSHIRT_SIZE_CHART,
      care: ["wash30", "noBleach", "noIronPrint", "dryShade"],
      faqs: [
        {
          q: "Can every shirt have a different name and number?",
          a: "Yes. Choose 'Add names and numbers' and fill one row per shirt. You can also paste a list from a spreadsheet.",
        },
        {
          q: "How long does printing take?",
          a: "Plain shirts ship from stock. Printed shirts are made after payment; the time shows at checkout.",
          todoLabel: "TODO days",
        },
        {
          q: "Can I return a personalised shirt?",
          a: "Printed shirts are made for you, so they can be returned only if they arrive damaged or wrong.",
          todoLabel: "TODO policy",
        },
        {
          q: "Do you give a better price for a full team or school?",
          a: "Yes. Use 'Bulk quote' and tell us the quantity; we send one quote with printing and delivery.",
        },
      ],
      orderedTogether,
      relatedProducts,
      reviews: [],
    };
  }

  if (isTrophy) {
    return {
      product,
      sku,
      eyebrow: `${product.categoryLabel.toUpperCase()} · ${typeLabel.toUpperCase()}`,
      typeLabel,
      shortDescription:
        "Durable award piece ready for sports days, school finals and annual prize ceremonies. Custom engraving available on the base.",
      colourOptions,
      sharedImages,
      model3d: {
        kind: "trophy",
        glbUrl: null,
        usdzUrl: null,
        poster: product.images[0] ?? null,
        ar: true,
        hotspots: [
          {
            id: "engraving",
            label: "Engraving here",
            side: "front",
            xPct: 50,
            yPct: 78,
          },
        ],
      },
      customisationMode,
      highlights: [
        { icon: "award", title: "Event-ready finish", text: "Clean shine built for podium photos." },
        { icon: "print", title: "Custom engraving", text: "Add up to 3 lines of your event text." },
        { icon: "shield", title: "Safe packing", text: "Packed carefully to prevent scratches in transit." },
        { icon: "truck", title: "Bulk event orders", text: "Order matching cups and medals in one quote." },
      ],
      overview: [
        {
          eyebrow: "ENGRAVING",
          eyebrowColor: "#B88200",
          title: "Your words on every trophy.",
          text: "Type your tournament title, winner category and date. We align and engrave the plate before dispatch.",
          chips: [
            { label: "Up to 3 lines" },
            { label: "30 chars per line" },
            { label: "Engraving method", todoLabel: "TODO" },
          ],
          image: product.images[0] ?? "/images/products/trophies.webp",
          imageAlt: product.name,
          imageBg: product.tint,
        },
      ],
      specs: [
        { label: "Material", value: "Metal / composite with base", todoLabel: "TODO confirm" },
        { label: "Engraving", value: "Custom nameplate", todoLabel: "TODO method" },
        { label: "Finishes", value: colourNames },
        { label: "Pack contains", value: "1 piece" },
        { label: "HSN code", value: "", todoLabel: "TODO" },
        { label: "Sold by", value: "GoPlay Infra", todoLabel: "TODO legal name & address" },
      ],
      care: ["wipeSoft", "keepDry", "noHarshChem", "dryShade"],
      faqs: [
        {
          q: "Can I engrave different winner names on each trophy?",
          a: "For multiple awards with different names, share your list through Bulk quote and our team confirms the layout.",
        },
        {
          q: "Are ribbons included with medals?",
          a: "Ribbon colour options depend on stock; confirm your school colour before dispatch.",
        },
      ],
      orderedTogether,
      relatedProducts,
      reviews: [],
    };
  }

  return {
    product,
    sku,
    eyebrow: `${product.categoryLabel.toUpperCase()} · ${typeLabel.toUpperCase()}`,
    typeLabel,
    shortDescription:
      "Sturdy school and campus furniture built for daily use. Ready-to-ship units can be ordered directly; larger batches get a custom quote.",
    colourOptions,
    sharedImages,
    model3d: {
      kind: "furniture",
      glbUrl: null,
      usdzUrl: null,
      poster: product.images[0] ?? null,
      ar: true,
      hotspots: [
        {
          id: "frame",
          label: "Steel frame",
          side: "front",
          xPct: 72,
          yPct: 64,
        },
      ],
    },
    customisationMode,
    highlights: [
      { icon: "shield", title: "Steel frame build", text: "Engineered for regular classroom and campus use." },
      { icon: "ruler", title: "Ergonomic sizing", text: "Practical height and seating comfort for students." },
      { icon: "truck", title: "Bulk delivery", text: "Coordinated delivery for classroom rollouts." },
      { icon: "award", title: "One vendor", text: "Order alongside sports grounds and play areas." },
    ],
    overview: [
      {
        eyebrow: "CAMPUS READY",
        eyebrowColor: "#1B9800",
        title: "Built to handle daily school schedules.",
        text: "Durable frames and smooth edges make these units suitable for classrooms, corridors and outdoor seating areas.",
        note: "Exact dimensions and finishes",
        noteTodo: "TODO confirm",
        image: product.images[0] ?? "/images/services/outdoor-bench.webp",
        imageAlt: product.name,
        imageBg: product.tint,
      },
    ],
    specs: [
      { label: "Frame", value: "Powder-coated steel", todoLabel: "TODO confirm" },
      { label: "Colours", value: colourNames },
      { label: "Dimensions", value: "", todoLabel: "TODO confirm" },
      { label: "Pack contains", value: "1 unit" },
      { label: "HSN code", value: "", todoLabel: "TODO" },
      { label: "Sold by", value: "GoPlay Infra", todoLabel: "TODO legal name & address" },
    ],
    care: ["wipeSoft", "keepDry", "noHarshChem", "tightenBolts"],
    faqs: [
      {
        q: "Can we order furniture for an entire floor or school?",
        a: "Yes. Use the Bulk quote button with your classroom count and city to receive one combined quote.",
      },
      {
        q: "Do you handle installation on site?",
        a: "Delivery and assembly scope are confirmed with your quote.",
        todoLabel: "TODO confirm",
      },
    ],
    orderedTogether,
    relatedProducts,
    reviews: [],
  };
}
