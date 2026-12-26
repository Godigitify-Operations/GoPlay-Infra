export type ProductGroupKey =
  | "sports"
  | "play-and-spaces"
  | "training"
  | "flooring"
  | "merchandise";

export type Place = "school" | "club" | "society" | "home" | "public";
export type ProductSetting = "indoor" | "outdoor" | "both";
export type ProductBuy = "online" | "quote" | "both";

export type ProductRecord = {
  slug: string;
  name: string;
  summary: string;
  /** Verified photo path; null renders the clean tinted "PHOTO COMING SOON" slot. */
  image: string | null;
  places: readonly Place[]; // TODO(content): GoPlay to confirm per product
  setting: ProductSetting; // TODO(content): GoPlay to confirm per product
  buy: ProductBuy; // TODO(content): only items sold in the Shop get "online" / "both"
};

export type ProductItemEntry = ProductRecord & {
  group: ProductGroupKey;
  groupName: string;
  groupShort: string;
  dot: string;
  href: string;
};

export type ProductGroupConfig = {
  key: ProductGroupKey;
  /** Short group code displayed on the hero tile ("GROUP 01"). */
  label: string;
  /** Short tab label when sticky bar is compact or on mobile. */
  shortName: string;
  /** Eyebrow tag inside product cards ("SPORTS", "PLAY", etc.). */
  cardTag: string;
  name: string;
  intro: string;
  ctaLabel: string;
  ctaHref: string;
  /** Group dot & rule accent colour. */
  dot: string;
  /** Accessible label text colour on white (e.g. #9A6A00 for Flooring AA contrast). */
  labelColor?: string;
  tint: string;
  /** Merchandise cards hide the Indoor/Outdoor pill and show "Sold in the Shop" on mobile. */
  hideSettingPill?: boolean;
  photo: string;
  photoAlt: string;
  products: readonly ProductRecord[];
};

// Flip to true once GoPlay confirms every product's places / setting / buy tags.
// While false, filters stay hidden in production builds (never ship guessed tags).
export const filterTagsConfirmed = false;

export const placeOptions: readonly { value: Place; label: string }[] = [
  { value: "school", label: "School" },
  { value: "club", label: "Club / academy" },
  { value: "society", label: "Society" },
  { value: "home", label: "Home" },
  { value: "public", label: "Public / govt" },
];

// Single source of truth for the Products page hero, sticky group bar, cards, ticker, and live search.
// TODO(content): replace representative photos and confirm all summaries & filter tags.
export const productGroupConfigs: readonly ProductGroupConfig[] = [
  {
    key: "sports",
    label: "GROUP 01",
    shortName: "Sports",
    cardTag: "SPORTS",
    name: "Sports products",
    intro:
      "Courts, turf and grounds for 16 sports, from cricket and football to kabaddi and wrestling.",
    ctaLabel: "Get a quote for sports",
    ctaHref: "/quote?group=sports",
    dot: "#1B9800",
    tint: "#EAF5E6",
    photo: "/images/menu-courts.jpg",
    photoAlt: "Outdoor multi-sport campus courts",
    products: [
      {
        slug: "cricket",
        name: "Cricket",
        summary: "Turf wickets, practice pitches and box cricket grounds.",
        image: "/images/catalogue/cricket.jpg",
        places: ["school", "club", "society", "public"],
        setting: "outdoor",
        buy: "quote",
      },
      {
        slug: "football",
        name: "Football",
        summary: "Artificial turf pitches, from 5-a-side to full size.",
        image: "/images/home/football-after.jpg",
        places: ["school", "club", "society", "public"],
        setting: "outdoor",
        buy: "quote",
      },
      {
        slug: "badminton",
        name: "Badminton",
        summary: "Indoor and outdoor badminton courts with mats or wood.",
        image: "/images/products/badminton.webp",
        places: ["school", "club", "society", "home"],
        setting: "indoor",
        buy: "quote",
      },
      {
        slug: "basketball",
        name: "Basketball",
        summary: "Full and half courts, with hoops and markings.",
        image: "/images/catalogue/basketball.jpg",
        places: ["school", "club", "society", "public"],
        setting: "both",
        buy: "quote",
      },
      {
        slug: "tennis",
        name: "Tennis",
        summary: "Hard and turf courts with nets and fencing.",
        image: "/images/catalogue/tennis.jpg",
        places: ["club", "society", "school", "home"],
        setting: "outdoor",
        buy: "quote",
      },
      {
        slug: "multi-sports",
        name: "Multi Sports",
        summary: "One court marked cleanly for several games.",
        image: "/images/menu-courts.jpg",
        places: ["school", "society", "public", "club"],
        setting: "outdoor",
        buy: "quote",
      },
      {
        slug: "hockey",
        name: "Hockey",
        summary: "Turf grounds with goals and line marking.",
        image: "/images/products/hockey.webp",
        places: ["school", "club", "public"],
        setting: "outdoor",
        buy: "quote",
      },
      {
        slug: "volleyball",
        name: "Volleyball",
        summary: "Indoor and outdoor courts with poles and nets.",
        image: "/images/products/volleyball.webp",
        places: ["school", "club", "society", "public"],
        setting: "both",
        buy: "quote",
      },
      {
        slug: "athletics",
        name: "Athletics",
        summary: "Running tracks and field event areas.",
        image: "/images/catalogue/athletics.jpg",
        places: ["school", "club", "public"],
        setting: "outdoor",
        buy: "quote",
      },
      {
        slug: "golf",
        name: "Golf",
        summary: "Putting greens and compact practice areas.",
        image: "/images/products/golf.webp",
        places: ["club", "home", "society"],
        setting: "outdoor",
        buy: "quote",
      },
      {
        slug: "skating",
        name: "Skating",
        summary: "Smooth rinks built for practice and play.",
        image: "/images/products/skating.webp",
        places: ["school", "society", "public"],
        setting: "outdoor",
        buy: "quote",
      },
      {
        slug: "kids-play",
        name: "Kids' Play",
        summary: "Colourful, soft surfaces for young children.",
        image: "/images/catalogue/playground.jpg",
        places: ["school", "society", "public", "home"],
        setting: "both",
        buy: "quote",
      },
      {
        slug: "kabaddi",
        name: "Kabaddi",
        summary: "Mats and marked courts for practice and matches.",
        image: "/images/products/kabaddi.webp",
        places: ["school", "club", "public"],
        setting: "both",
        buy: "quote",
      },
      {
        slug: "boxing",
        name: "Boxing",
        summary: "Rings, mats and training setups for academies.",
        image: "/images/products/boxing.webp",
        places: ["club", "school"],
        setting: "indoor",
        buy: "quote",
      },
      {
        slug: "gym-mat",
        name: "Gym Mat",
        summary: "Hard-wearing floor mats for gyms and fitness zones.",
        image: "/images/products/gym-mat.webp",
        places: ["club", "society", "home", "school"],
        setting: "indoor",
        buy: "quote",
      },
      {
        slug: "wrestling",
        name: "Wrestling",
        summary: "Padded mats for training and competitions.",
        image: null, // TODO(content): photo pending (image-generator quota reset)
        places: ["club", "school", "public"],
        setting: "indoor",
        buy: "quote",
      },
    ],
  },
  {
    key: "play-and-spaces",
    label: "GROUP 02",
    shortName: "Play",
    cardTag: "PLAY & SPACES",
    name: "Play & spaces",
    intro:
      "Swings, outdoor furniture and soft play areas for schools, parks and housing societies.",
    ctaLabel: "Get a quote for play",
    ctaHref: "/quote?group=play",
    dot: "#0033B8",
    tint: "#EBF0FC",
    photo: "/images/menu-playground.jpg",
    photoAlt: "Colourful outdoor children playground",
    products: [
      {
        slug: "swings",
        name: "Swings",
        summary: "Safe swings for schools, parks and societies.",
        image: "/images/menu-playground.jpg",
        places: ["school", "society", "public", "home"],
        setting: "outdoor",
        buy: "quote",
      },
      {
        slug: "furniture",
        name: "Furniture",
        summary: "Desks, benches and seating for campuses and parks.",
        image: "/images/hero-campus.jpg",
        places: ["school", "society", "public"],
        setting: "both",
        buy: "quote",
      },
      {
        slug: "soft-playing-area",
        name: "Soft playing area",
        summary: "Padded indoor play zones for young children.",
        image: "/images/products/soft-playing-area.webp",
        places: ["school", "society", "home"],
        setting: "indoor",
        buy: "quote",
      },
    ],
  },
  {
    key: "training",
    label: "GROUP 03",
    shortName: "Training",
    cardTag: "TRAINING",
    name: "Training equipment",
    intro: "Practice gear for academies, clubs and school nets.",
    ctaLabel: "Get a quote for training",
    ctaHref: "/quote?group=training",
    dot: "#E6222E",
    tint: "#FDECEC",
    photo: "/images/home/goplay-court-after-tall.jpg",
    photoAlt: "Floodlit sports training court at dusk",
    products: [
      {
        slug: "bowling-machine",
        name: "Bowling machine",
        summary: "Reliable practice machines for solo and coached batting.",
        image: "/images/products/bowling-machine.webp",
        places: ["club", "school", "home"],
        setting: "both",
        buy: "quote",
      },
      {
        slug: "net-cage",
        name: "Net cage",
        summary: "Fixed or movable practice cages with full netting.",
        image: "/images/home/cricket-after.jpg",
        places: ["club", "school", "society"],
        setting: "outdoor",
        buy: "quote",
      },
      {
        slug: "nets-and-pole",
        name: "Nets & pole",
        summary: "Nets, poles and ball-stop fencing built for daily use.",
        image: "/images/products/nets-and-pole.webp",
        places: ["school", "club", "society", "public"],
        setting: "outdoor",
        buy: "quote",
      },
    ],
  },
  {
    key: "flooring",
    label: "GROUP 04",
    shortName: "Flooring",
    cardTag: "FLOORING",
    name: "Flooring",
    intro: "Sports floors for indoor halls and courts.",
    ctaLabel: "Get a quote for flooring",
    ctaHref: "/quote?group=flooring",
    dot: "#D99A00",
    labelColor: "#9A6A00",
    tint: "#FFF6DB",
    photo: "/images/home/pickleball-after.jpg",
    photoAlt: "Fresh acrylic sports court flooring",
    products: [
      {
        slug: "vinyl-synthetic",
        name: "Vinyl / Synthetic",
        summary: "Easy-care sheet flooring for indoor sports halls.",
        image: "/images/products/vinyl-synthetic.webp",
        places: ["school", "club", "society"],
        setting: "indoor",
        buy: "quote",
      },
      {
        slug: "wooden",
        name: "Wooden",
        summary: "Sprung wooden floors for indoor multi-sport courts.",
        image: "/images/catalogue/wooden.jpg",
        places: ["school", "club", "public"],
        setting: "indoor",
        buy: "quote",
      },
    ],
  },
  {
    key: "merchandise",
    label: "GROUP 05",
    shortName: "Merch",
    cardTag: "MERCHANDISE",
    name: "Merchandise",
    intro: "Team T-shirts and trophies for your matches and events.",
    ctaLabel: "Open the Shop",
    ctaHref: "/shop",
    dot: "#5A4FCF",
    tint: "#EFEEFC",
    hideSettingPill: true,
    photo: "/images/catalogue/wooden.jpg",
    photoAlt: "Sports merchandise and court timber finishes",
    products: [
      {
        slug: "t-shirts",
        name: "T-shirts",
        summary: "Team and event T-shirts printed with your logo.",
        image: "/images/products/t-shirts.webp",
        places: ["school", "club", "society"],
        setting: "both",
        buy: "online",
      },
      {
        slug: "trophies",
        name: "Trophies",
        summary: "Custom trophies and medals for matches and annual days.",
        image: "/images/products/trophies.webp",
        places: ["school", "club", "society", "public"],
        setting: "indoor",
        buy: "online",
      },
    ],
  },
];

export const allProductItems: readonly ProductItemEntry[] =
  productGroupConfigs.flatMap((group) =>
    group.products.map((p) => ({
      ...p,
      group: group.key,
      groupName: group.name,
      groupShort: group.shortName,
      dot: group.dot,
      href: `/products/${p.slug}`,
    })),
  );

export const totalProductCount = allProductItems.length;

export const typingSearchTerms = [
  "cricket turf",
  "basketball court",
  "bowling machine",
  "swings",
  "wooden flooring",
  "trophies",
  "badminton court",
  "net cage",
] as const;

export const popularProductChips = [
  { label: "Cricket turf", href: "/products/cricket/cricket-turf" },
  { label: "Basketball court", href: "/products/basketball" },
  { label: "Bowling machine", href: "/products/bowling-machine" },
  { label: "Swings", href: "/products/swings" },
  { label: "Trophies", href: "/products/trophies" },
] as const;

export const productsHeroCopy = {
  title: "Products",
  sideLine: `Courts, turf, play areas, training gear and merchandise. ${totalProductCount} products in ${productGroupConfigs.length} groups, designed, supplied and installed by one team.`,
  mobileLine: `Courts, turf, play areas, training gear and merchandise. ${totalProductCount} products, ${productGroupConfigs.length} groups, one team.`,
  finderLink: "Find the right build",
  expertLink: "Talk to an expert",
  staticPlaceholder: "Search cricket, swings, bowling machine...",
} as const;
