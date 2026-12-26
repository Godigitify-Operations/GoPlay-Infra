import type { CatalogueGroup, ProductItem } from "./types";

// Sample data until the API is ready.
const productGroups: CatalogueGroup[] = [
  {
    slug: "sports",
    name: "Sports",
    menuName: "Sports products",
    entries: [
      {
        slug: "cricket",
        name: "Cricket",
        summary: "Practice nets, box cricket and full grounds.",
        image: "/images/catalogue/cricket.jpg",
      },
      {
        slug: "football",
        name: "Football",
        summary: "Turf grounds, goals and ball-stop nets.",
        image: "/images/catalogue/football.jpg",
      },
      {
        slug: "badminton",
        name: "Badminton",
        summary: "Indoor courts with mat or wooden floors.",
        image: "/images/catalogue/badminton.jpg",
      },
      {
        slug: "basketball",
        name: "Basketball",
        summary: "Full and half courts with hoops and lines.",
        image: "/images/catalogue/basketball.jpg",
      },
      {
        slug: "tennis",
        name: "Tennis",
        summary: "Hard and turf courts with nets and fencing.",
        image: "/images/catalogue/tennis.jpg",
      },
      {
        slug: "multi-sports",
        name: "Multi Sports",
        summary: "One court marked for several games.",
        image: "/images/menu-courts.jpg",
      },
      {
        slug: "hockey",
        name: "Hockey",
        summary: "Turf grounds with goals and line marking.",
        image: "/images/catalogue/football.jpg",
      },
      {
        slug: "volleyball",
        name: "Volleyball",
        summary: "Indoor and outdoor courts with poles and nets.",
        image: "/images/catalogue/basketball.jpg",
      },
      {
        slug: "athletics",
        name: "Athletics",
        summary: "Running tracks and field event areas.",
        image: "/images/catalogue/athletics.jpg",
      },
      {
        slug: "golf",
        name: "Golf",
        summary: "Putting greens and practice areas.",
        image: "/images/catalogue/football.jpg",
      },
      {
        slug: "skating",
        name: "Skating",
        summary: "Smooth rinks for practice and play.",
        image: "/images/catalogue/tennis.jpg",
      },
      {
        slug: "kids-play",
        name: "Kids' Play",
        summary: "Colourful, soft surfaces for young children.",
        image: "/images/catalogue/playground.jpg",
      },
      {
        slug: "kabaddi",
        name: "Kabaddi",
        summary: "Mats and marked courts for practice and matches.",
        image: "/images/catalogue/badminton.jpg",
      },
      {
        slug: "boxing",
        name: "Boxing",
        summary: "Rings, mats and training gear.",
        image: "/images/catalogue/wooden.jpg",
      },
      {
        slug: "gym-mat",
        name: "Gym Mat",
        summary: "Hard-wearing floor mats for gyms.",
        image: "/images/catalogue/badminton.jpg",
      },
      {
        slug: "wrestling",
        name: "Wrestling",
        summary: "Padded mats for training and matches.",
        image: "/images/catalogue/badminton.jpg",
      },
    ],
  },
  {
    slug: "play-and-spaces",
    name: "Play and spaces",
    entries: [
      {
        slug: "swings",
        name: "Swings",
        summary: "Swings for schools, parks and societies.",
        image: "/images/catalogue/playground.jpg",
      },
      {
        slug: "furniture",
        name: "Furniture",
        summary: "Desks, benches and seating.",
        image: "/images/hero-campus.jpg",
      },
      {
        slug: "soft-playing-area",
        name: "Soft playing area",
        summary: "Padded indoor play for young children.",
        image: "/images/catalogue/playground.jpg",
      },
    ],
  },
  {
    slug: "training",
    name: "Training equipment",
    entries: [
      {
        slug: "bowling-machine",
        name: "Bowling machine",
        summary: "For solo and coached batting practice.",
        image: "/images/catalogue/cricket.jpg",
      },
      {
        slug: "net-cage",
        name: "Net cage",
        summary: "Fixed or movable practice cages.",
        image: "/images/catalogue/cricket.jpg",
      },
      {
        slug: "nets-and-pole",
        name: "Nets and pole",
        summary: "Nets, poles and ball-stop fencing.",
        image: "/images/catalogue/cricket.jpg",
      },
    ],
  },
  {
    slug: "flooring",
    name: "Flooring",
    entries: [
      {
        slug: "vinyl-synthetic",
        name: "Vinyl / Synthetic",
        summary: "Sheet flooring for indoor halls.",
        image: "/images/catalogue/badminton.jpg",
      },
      {
        slug: "wooden",
        name: "Wooden",
        summary: "Wooden floors for indoor courts.",
        image: "/images/catalogue/wooden.jpg",
      },
    ],
  },
  {
    slug: "merchandise",
    name: "Merchandise",
    entries: [
      {
        slug: "t-shirts",
        name: "T-shirts",
        summary: "Team and event T-shirts with your logo.",
        image: "/images/menu-courts.jpg",
      },
      {
        slug: "trophies",
        name: "Trophies",
        summary: "Trophies for matches and annual days.",
        image: "/images/catalogue/wooden.jpg",
      },
    ],
  },
];

const serviceGroups: CatalogueGroup[] = [
  {
    slug: "surfaces",
    name: "Surfaces and flooring",
    entries: [
      {
        slug: "artificial-turf",
        name: "Artificial turf",
        summary: "Turf for sport, landscaping and play areas.",
        image: "/images/catalogue/football.jpg",
      },
      {
        slug: "pu-and-acrylic",
        name: "PU and acrylic flooring",
        summary: "Cushioned, coloured courts with sharp lines.",
        image: "/images/menu-courts.jpg",
      },
      {
        slug: "epdm-and-rubber",
        name: "EPDM and rubber flooring",
        summary: "Soft, safe surfaces for play areas and tracks.",
        image: "/images/catalogue/playground.jpg",
      },
      {
        slug: "wooden-flooring",
        name: "Wooden flooring",
        summary: "Sprung wooden floors for indoor sport.",
        image: "/images/catalogue/wooden.jpg",
      },
      {
        slug: "vinyl-and-synthetic",
        name: "Vinyl and synthetic",
        summary: "Quick-to-lay flooring for halls.",
        image: "/images/catalogue/badminton.jpg",
      },
      {
        slug: "flex-life-tiles",
        name: "Flex Life tiles",
        summary: "Click-together tiles for courts and terraces.",
        image: "/images/catalogue/tennis.jpg",
      },
      {
        slug: "mats",
        name: "Mats",
        summary: "Mats for gyms, combat sports and play.",
        image: "/images/catalogue/badminton.jpg",
      },
    ],
  },
  {
    slug: "play",
    name: "Play equipment",
    entries: [
      {
        slug: "outdoor-playground",
        name: "Outdoor playground equipment",
        summary: "Climbing, sliding and swinging for every age.",
        image: "/images/catalogue/playground.jpg",
      },
      {
        slug: "hdpe-play-systems",
        name: "HDPE play systems",
        summary: "Strong, colourful play units for open spaces.",
        image: "/images/catalogue/playground.jpg",
      },
      {
        slug: "slides-swings-seesaws",
        name: "Slides, swings and seesaws",
        summary: "Single pieces for small and large spaces.",
        image: "/images/catalogue/playground.jpg",
      },
      {
        slug: "indoor-soft-play",
        name: "Indoor soft play",
        summary: "Padded play zones for young children.",
        image: "/images/catalogue/playground.jpg",
      },
    ],
  },
  {
    slug: "courts",
    name: "Courts, grounds and training",
    entries: [
      {
        slug: "court-systems",
        name: "Court systems",
        summary: "Complete courts with surface, lines and posts.",
        image: "/images/catalogue/basketball.jpg",
      },
      {
        slug: "grounds-and-tracks",
        name: "Grounds and tracks",
        summary: "Levelled grounds and running tracks.",
        image: "/images/catalogue/athletics.jpg",
      },
      {
        slug: "bowling-machines",
        name: "Bowling machines",
        summary: "Supply, setup and training for your staff.",
        image: "/images/catalogue/cricket.jpg",
      },
      {
        slug: "nets-cages-poles",
        name: "Nets, cages and poles",
        summary: "Structure and netting for safe practice.",
        image: "/images/catalogue/cricket.jpg",
      },
    ],
  },
  {
    slug: "fitness",
    name: "Fitness",
    entries: [
      {
        slug: "outdoor-gym",
        name: "Outdoor gym equipment",
        summary: "Gym equipment made to stay outdoors.",
        image: "/images/catalogue/playground.jpg",
      },
    ],
  },
  {
    slug: "furniture",
    name: "Furniture",
    entries: [
      {
        slug: "school-furniture",
        name: "School furniture",
        summary: "Desks, benches and storage for classrooms.",
        image: "/images/hero-campus.jpg",
      },
      {
        slug: "outdoor-furniture",
        name: "Outdoor furniture",
        summary: "Benches and seating for open areas.",
        image: "/images/hero-campus.jpg",
      },
    ],
  },
];

const productItems: Record<string, ProductItem[]> = {
  cricket: [
    {
      slug: "cricket-turf",
      name: "Cricket turf",
      summary: "Short, dense artificial grass for pitches and practice lanes.",
      image: "/images/catalogue/football.jpg",
      points: [
        "Steady bounce on a firm base",
        "Supplied in rolls, cut to your lane",
        "Supply only, or installed by us",
      ],
    },
    {
      slug: "practice-net-cage",
      name: "Practice net cage",
      summary: "A framed cage with netting on all sides and the roof.",
      image: "/images/catalogue/cricket.jpg",
      points: [
        "Fixed or movable frame",
        "One or more lanes",
        "Netting chosen for the ball you use",
      ],
    },
  ],
};

export async function getProductGroups() {
  return productGroups;
}

export async function getServiceGroups() {
  return serviceGroups;
}

function findEntry(groups: CatalogueGroup[], slug: string) {
  const group = groups.find((g) => g.entries.some((e) => e.slug === slug));
  const entry = group?.entries.find((e) => e.slug === slug);
  if (!group || !entry) return null;
  return {
    entry,
    related: group.entries.filter((e) => e.slug !== slug).slice(0, 4),
  };
}

export async function getProduct(slug: string) {
  return findEntry(productGroups, slug);
}

export async function getService(slug: string) {
  return findEntry(serviceGroups, slug);
}

export async function getProductItems(slug: string) {
  return productItems[slug] ?? [];
}

export async function getProductItemParams() {
  return Object.entries(productItems).flatMap(([slug, items]) =>
    items.map((item) => ({ slug, item: item.slug })),
  );
}
