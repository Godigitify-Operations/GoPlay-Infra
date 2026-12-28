export type ServiceGroupKey =
  | "surfaces"
  | "play"
  | "courts"
  | "fitness"
  | "furniture";

export type ServiceStage = "Design" | "Supply" | "Install" | "Care";

export type ServiceRecord = {
  slug: string;
  name: string;
  summary: string;
  /** Verified photo path; null renders the clean tinted "PHOTO COMING SOON" slot. */
  image: string | null;
  stages: readonly ServiceStage[];
};

export type ServiceGroupConfig = {
  key: ServiceGroupKey;
  shortName: string;
  cardTag: string;
  name: string;
  intro: string;
  ctaLabel: string;
  ctaHref: string;
  dot: string;
  /** Accessible label text colour on white (e.g. #9A6A00 for Fitness AA contrast). */
  labelColor?: string;
  tint: string;
  photo: string;
  photoAlt: string;
  services: readonly ServiceRecord[];
};

export const serviceStages: readonly ServiceStage[] = [
  "Design",
  "Supply",
  "Install",
  "Care",
];

export const heroVerbs = [
  { word: "design", color: "#1B9800" },
  { word: "supply", color: "#0033B8" },
  { word: "install", color: "#E6222E" },
  { word: "care for", color: "#B87E00" },
] as const;

export const servicesHeroCopy = {
  eyebrow: "SERVICES",
  titleStart: "We",
  titleEnd: "sports grounds.",
  sub: "Surfaces, play areas, courts, fitness and furniture for schools, societies, clubs and homes. Designed, supplied, installed and cared for by one team.",
  primaryLabel: "Get a free quote",
  primaryHref: "/quote",
  secondaryLabel: "Talk to an expert",
  secondaryHref: "/contact",
} as const;

export const heroDeckSlides = [
  {
    key: "play",
    label: "Play equipment",
    dot: "#0033B8",
    photo: "/images/menu-playground.jpg",
    alt: "Colourful outdoor playground play equipment",
  },
  {
    key: "flex-life-tiles",
    label: "Flex Life tiles",
    dot: "#1B9800",
    photo: "/images/menu-courts.jpg",
    alt: "Multi-colour interlocking outdoor sports court tiles",
  },
  {
    key: "grounds-and-tracks",
    label: "Grounds and tracks",
    dot: "#E6222E",
    photo: "/images/catalogue/athletics.jpg",
    alt: "Running track and sports ground",
  },
  {
    key: "outdoor-gym",
    label: "Outdoor gym equipment",
    dot: "#D99A00",
    photo: "/images/products/gym-mat.webp",
    alt: "Fitness and gym equipment",
  },
] as const;

// Single source of truth matching the exact slugs in features/catalogue/queries.ts.
// TODO(content): replace representative photos and confirm all descriptions.
export const serviceGroupConfigs: readonly ServiceGroupConfig[] = [
  {
    key: "surfaces",
    shortName: "Surfaces",
    cardTag: "SURFACES",
    name: "Surfaces and flooring",
    intro:
      "Turf, court coatings, rubber, wooden and vinyl floors, tiles and mats.",
    ctaLabel: "Get a quote for surfaces",
    ctaHref: "/quote?group=surfaces",
    dot: "#1B9800",
    tint: "#EAF5E6",
    photo: "/images/catalogue/cricket.jpg",
    photoAlt: "Artificial turf and sports flooring",
    services: [
      {
        slug: "artificial-turf",
        name: "Artificial turf",
        summary: "Turf for football, cricket, hockey and play areas.",
        image: "/images/catalogue/cricket.jpg",
        stages: serviceStages,
      },
      {
        slug: "pu-and-acrylic",
        name: "PU and acrylic flooring",
        summary:
          "Cushioned and hard court coatings for tennis, basketball and more.",
        image: "/images/catalogue/tennis.jpg",
        stages: serviceStages,
      },
      {
        slug: "epdm-and-rubber",
        name: "EPDM and rubber flooring",
        summary: "Soft, safe rubber surfaces for play areas and tracks.",
        image: "/images/services/epdm-floor.webp",
        stages: serviceStages,
      },
      {
        slug: "wooden-flooring",
        name: "Wooden flooring",
        summary: "Sprung wooden floors for indoor courts and halls.",
        image: "/images/catalogue/wooden.jpg",
        stages: serviceStages,
      },
      {
        slug: "vinyl-and-synthetic",
        name: "Vinyl and synthetic",
        summary: "Indoor sports vinyl for badminton, halls and gyms.",
        image: "/images/products/vinyl-synthetic.webp",
        stages: serviceStages,
      },
      {
        slug: "flex-life-tiles",
        name: "Flex Life tiles",
        summary: "Interlocking court tiles, quick to lay indoors or out.",
        image: "/images/menu-courts.jpg",
        stages: serviceStages,
      },
      {
        slug: "mats",
        name: "Mats",
        summary: "Mats for gyms, wrestling, kabaddi and play.",
        image: "/images/products/gym-mat.webp",
        stages: serviceStages,
      },
    ],
  },
  {
    key: "play",
    shortName: "Play",
    cardTag: "PLAY EQUIPMENT",
    name: "Play equipment",
    intro:
      "Playgrounds, HDPE play systems, slides, swings and indoor soft play.",
    ctaLabel: "Get a quote for play equipment",
    ctaHref: "/quote?group=play",
    dot: "#0033B8",
    tint: "#EBF0FC",
    photo: "/images/menu-playground.jpg",
    photoAlt: "Colourful outdoor playground play equipment",
    services: [
      {
        slug: "outdoor-playground",
        name: "Outdoor playground equipment",
        summary: "Play structures for schools, parks and societies.",
        image: "/images/menu-playground.jpg",
        stages: serviceStages,
      },
      {
        slug: "hdpe-play-systems",
        name: "HDPE play systems",
        summary: "Weather-proof HDPE play units in bright colours.",
        image: "/images/services/hdpe-play.webp",
        stages: serviceStages,
      },
      {
        slug: "slides-swings-seesaws",
        name: "Slides, swings and see-saws",
        summary: "Classic play pieces, single or as a set.",
        image: "/images/services/swings-slides.webp",
        stages: serviceStages,
      },
      {
        slug: "indoor-soft-play",
        name: "Indoor soft play",
        summary: "Padded play zones for indoor spaces.",
        image: "/images/products/soft-playing-area.webp",
        stages: serviceStages,
      },
    ],
  },
  {
    key: "courts",
    shortName: "Courts",
    cardTag: "COURTS",
    name: "Courts, grounds and training",
    intro: "Complete courts, playing fields, tracks and practice gear.",
    ctaLabel: "Get a quote for courts",
    ctaHref: "/quote?group=courts",
    dot: "#E6222E",
    tint: "#FDECEC",
    photo: "/images/catalogue/basketball.jpg",
    photoAlt: "Complete outdoor basketball court system",
    services: [
      {
        slug: "court-systems",
        name: "Court systems",
        summary: "Complete courts: base, surface, markings, posts and fencing.",
        image: "/images/catalogue/basketball.jpg",
        stages: serviceStages,
      },
      {
        slug: "grounds-and-tracks",
        name: "Grounds and tracks",
        summary: "Playing fields and running tracks, levelled and marked.",
        image: "/images/catalogue/athletics.jpg",
        stages: serviceStages,
      },
      {
        slug: "bowling-machines",
        name: "Bowling machines",
        summary: "Cricket bowling machines for nets and academies.",
        image: "/images/products/bowling-machine.webp",
        stages: serviceStages,
      },
      {
        slug: "nets-cages-poles",
        name: "Nets, cages and poles",
        summary: "Practice nets, cages and poles for every sport.",
        image: "/images/products/nets-and-pole.webp",
        stages: serviceStages,
      },
    ],
  },
  {
    key: "fitness",
    shortName: "Fitness",
    cardTag: "FITNESS",
    name: "Fitness",
    intro: "Open-air fitness for parks, societies and campuses.",
    ctaLabel: "Get a quote for fitness",
    ctaHref: "/quote?group=fitness",
    dot: "#D99A00",
    labelColor: "#9A6A00",
    tint: "#FFF6DB",
    photo: "/images/products/gym-mat.webp",
    photoAlt: "Modern gym and fitness flooring equipment",
    services: [
      {
        slug: "outdoor-gym",
        name: "Outdoor gym equipment",
        summary: "Open-air fitness stations for parks and societies.",
        image: null, // TODO(content): real outdoor gym stations photo needed
        stages: serviceStages,
      },
    ],
  },
  {
    key: "furniture",
    shortName: "Furniture",
    cardTag: "FURNITURE",
    name: "Furniture",
    intro: "Furniture for classrooms, campuses and parks.",
    ctaLabel: "Get a quote for furniture",
    ctaHref: "/quote?group=furniture",
    dot: "#5A4FCF",
    tint: "#EFEEFC",
    photo: "/images/services/outdoor-bench.webp",
    photoAlt: "Outdoor wooden bench and campus seating",
    services: [
      {
        slug: "school-furniture",
        name: "School furniture",
        summary: "Desks, benches and furniture for classrooms.",
        image: null, // TODO(content): real classroom desks/benches photo needed
        stages: serviceStages,
      },
      {
        slug: "outdoor-furniture",
        name: "Outdoor furniture",
        summary: "Benches and seating for campuses and parks.",
        image: "/images/services/outdoor-bench.webp",
        stages: serviceStages,
      },
    ],
  },
];

export const totalServiceCount = serviceGroupConfigs.reduce(
  (sum, group) => sum + group.services.length,
  0,
);
