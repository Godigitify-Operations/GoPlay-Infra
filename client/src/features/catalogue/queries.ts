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
        image: "/images/photos/cricket-nets-green.webp",
      },
      {
        slug: "football",
        name: "Football",
        summary: "Turf grounds, goals and ball-stop nets.",
        image: "/images/photos/football-corner.webp",
      },
      {
        slug: "badminton",
        name: "Badminton",
        summary: "Indoor courts with mat or wooden floors.",
        image: "/images/photos/badminton-hall.webp",
      },
      {
        slug: "basketball",
        name: "Basketball",
        summary: "Full and half courts with hoops and lines.",
        image: "/images/photos/basketball-campus.webp",
      },
      {
        slug: "tennis",
        name: "Tennis",
        summary: "Hard and turf courts with nets and fencing.",
        image: "/images/photos/tennis-blue.webp",
      },
      {
        slug: "multi-sports",
        name: "Multi Sports",
        summary: "One court marked for several games.",
        image: "/images/photos/futsal-blue-hall.webp",
      },
      {
        slug: "hockey",
        name: "Hockey",
        summary: "Turf grounds with goals and line marking.",
        image: "/images/photos/hockey-blue.webp",
      },
      {
        slug: "volleyball",
        name: "Volleyball",
        summary: "Indoor and outdoor courts with poles and nets.",
        image: "/images/photos/volleyball-court.webp",
      },
      {
        slug: "athletics",
        name: "Athletics",
        summary: "Running tracks and field event areas.",
        image: "/images/photos/track-lanes.webp",
      },
      {
        slug: "golf",
        name: "Golf",
        summary: "Putting greens and practice areas.",
        image: "/images/photos/golf-green.webp",
      },
      {
        slug: "skating",
        name: "Skating",
        summary: "Smooth rinks for practice and play.",
        image: "/images/photos/skating-track.webp",
      },
      {
        slug: "kids-play",
        name: "Kids' Play",
        summary: "Colourful, soft surfaces for young children.",
        image: "/images/photos/playground-tower.webp",
      },
      {
        slug: "kabaddi",
        name: "Kabaddi",
        summary: "Mats and marked courts for practice and matches.",
        image: "/images/photos/kabaddi-match.webp",
      },
      {
        slug: "boxing",
        name: "Boxing",
        summary: "Rings, mats and training gear.",
        image: "/images/photos/boxing-ring.webp",
      },
      {
        slug: "gym-mat",
        name: "Gym Mat",
        summary: "Hard-wearing floor mats for gyms.",
        image: "/images/photos/gym-floor.webp",
      },
      {
        slug: "wrestling",
        name: "Wrestling",
        summary: "Padded mats for training and matches.",
        image: "/images/photos/wrestling-mat.webp",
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
        image: "/images/photos/swings-park.webp",
      },
      {
        slug: "furniture",
        name: "Furniture",
        summary: "Desks, benches and seating.",
        image: "/images/photos/classroom-blue.webp",
      },
      {
        slug: "soft-playing-area",
        name: "Soft playing area",
        summary: "Padded indoor play for young children.",
        image: "/images/photos/softplay-balls.webp",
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
        image: "/images/photos/bowling-machine.webp",
      },
      {
        slug: "net-cage",
        name: "Net cage",
        summary: "Fixed or movable practice cages.",
        image: "/images/photos/cricket-nets-turf.webp",
      },
      {
        slug: "nets-and-pole",
        name: "Nets and pole",
        summary: "Nets, poles and ball-stop fencing.",
        image: "/images/photos/volleyball-hall.webp",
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
        image: "/images/photos/futsal-blue-hall.webp",
      },
      {
        slug: "wooden",
        name: "Wooden",
        summary: "Wooden floors for indoor courts.",
        image: "/images/photos/badminton-wood-hall.webp",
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
        image: "/images/photos/polo-stack.webp",
      },
      {
        slug: "trophies",
        name: "Trophies",
        summary: "Trophies for matches and annual days.",
        image: "/images/photos/trophies-silver.webp",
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
        image: "/images/photos/turf-closeup.webp",
      },
      {
        slug: "pu-and-acrylic",
        name: "PU and acrylic flooring",
        summary: "Cushioned, coloured courts with sharp lines.",
        image: "/images/photos/tennis-cyan.webp",
      },
      {
        slug: "epdm-and-rubber",
        name: "EPDM and rubber flooring",
        summary: "Soft, safe surfaces for play areas and tracks.",
        image: "/images/photos/rubber-tiles.webp",
      },
      {
        slug: "wooden-flooring",
        name: "Wooden flooring",
        summary: "Sprung wooden floors for indoor sport.",
        image: "/images/photos/wood-floor.webp",
      },
      {
        slug: "vinyl-and-synthetic",
        name: "Vinyl and synthetic",
        summary: "Quick-to-lay flooring for halls.",
        image: "/images/photos/futsal-blue-hall.webp",
      },
      {
        slug: "flex-life-tiles",
        name: "Flex Life tiles",
        summary: "Click-together tiles for courts and terraces.",
        image: "/images/photos/basketball-colour.webp",
      },
      {
        slug: "mats",
        name: "Mats",
        summary: "Mats for gyms, combat sports and play.",
        image: "/images/photos/gym-floor.webp",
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
        image: "/images/photos/playground-yellow.webp",
      },
      {
        slug: "hdpe-play-systems",
        name: "HDPE play systems",
        summary: "Strong, colourful play units for open spaces.",
        image: "/images/photos/playground-green.webp",
      },
      {
        slug: "slides-swings-seesaws",
        name: "Slides, swings and seesaws",
        summary: "Single pieces for small and large spaces.",
        image: "/images/photos/swings-park.webp",
      },
      {
        slug: "indoor-soft-play",
        name: "Indoor soft play",
        summary: "Padded play zones for young children.",
        image: "/images/photos/softplay-green.webp",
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
        image: "/images/photos/basketball-night.webp",
      },
      {
        slug: "grounds-and-tracks",
        name: "Grounds and tracks",
        summary: "Levelled grounds and running tracks.",
        image: "/images/photos/track-grandstand.webp",
      },
      {
        slug: "bowling-machines",
        name: "Bowling machines",
        summary: "Supply, setup and training for your staff.",
        image: "/images/photos/bowling-machine.webp",
      },
      {
        slug: "nets-cages-poles",
        name: "Nets, cages and poles",
        summary: "Structure and netting for safe practice.",
        image: "/images/photos/cricket-nets-row.webp",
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
        image: "/images/photos/rubber-tiles-gym.webp",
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
        image: "/images/photos/classroom-desks.webp",
      },
      {
        slug: "outdoor-furniture",
        name: "Outdoor furniture",
        summary: "Benches and seating for open areas.",
        image: "/images/photos/bench-timber.webp",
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
      image: "/images/photos/cricket-nets-lanes.webp",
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
      image: "/images/photos/cricket-nets-turf.webp",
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
