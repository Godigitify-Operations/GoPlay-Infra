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
    photo: "/images/photos/playground-tower.webp",
    alt: "Blue and yellow playground tower with slides",
  },
  {
    key: "flex-life-tiles",
    label: "Flex Life tiles",
    dot: "#1B9800",
    photo: "/images/photos/basketball-colour.webp",
    alt: "Aerial view of a basketball court in blue, red and yellow",
  },
  {
    key: "grounds-and-tracks",
    label: "Grounds and tracks",
    dot: "#E6222E",
    photo: "/images/photos/track-lanes.webp",
    alt: "Numbered lanes on a red synthetic running track",
  },
  {
    key: "outdoor-gym",
    label: "Outdoor gym equipment",
    dot: "#D99A00",
    photo: "/images/photos/rubber-tiles-gym.webp",
    alt: "Outdoor gym station on red rubber safety tiles",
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
    photo: "/images/photos/turf-rolls.webp",
    photoAlt: "Rolls of artificial turf",
    services: [
      {
        slug: "artificial-turf",
        name: "Artificial turf",
        summary: "Turf for football, cricket, hockey and play areas.",
        image: "/images/photos/turf-closeup.webp",
        stages: serviceStages,
      },
      {
        slug: "pu-and-acrylic",
        name: "PU and acrylic flooring",
        summary:
          "Cushioned and hard court coatings for tennis, basketball and more.",
        image: "/images/photos/tennis-cyan.webp",
        stages: serviceStages,
      },
      {
        slug: "epdm-and-rubber",
        name: "EPDM and rubber flooring",
        summary: "Soft, safe rubber surfaces for play areas and tracks.",
        image: "/images/photos/rubber-tiles.webp",
        stages: serviceStages,
      },
      {
        slug: "wooden-flooring",
        name: "Wooden flooring",
        summary: "Sprung wooden floors for indoor courts and halls.",
        image: "/images/photos/badminton-wood-hall.webp",
        stages: serviceStages,
      },
      {
        slug: "vinyl-and-synthetic",
        name: "Vinyl and synthetic",
        summary: "Indoor sports vinyl for badminton, halls and gyms.",
        image: "/images/photos/futsal-blue-hall.webp",
        stages: serviceStages,
      },
      {
        slug: "flex-life-tiles",
        name: "Flex Life tiles",
        summary: "Interlocking court tiles, quick to lay indoors or out.",
        image: "/images/photos/basketball-colour.webp",
        stages: serviceStages,
      },
      {
        slug: "mats",
        name: "Mats",
        summary: "Mats for gyms, wrestling, kabaddi and play.",
        image: "/images/photos/gym-floor.webp",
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
    photo: "/images/photos/playground-yellow.webp",
    photoAlt: "Climbing frame and slide on yellow safety flooring",
    services: [
      {
        slug: "outdoor-playground",
        name: "Outdoor playground equipment",
        summary: "Play structures for schools, parks and societies.",
        image: "/images/photos/playground-tower.webp",
        stages: serviceStages,
      },
      {
        slug: "hdpe-play-systems",
        name: "HDPE play systems",
        summary: "Weather-proof HDPE play units in bright colours.",
        image: "/images/photos/playground-green.webp",
        stages: serviceStages,
      },
      {
        slug: "slides-swings-seesaws",
        name: "Slides, swings and see-saws",
        summary: "Classic play pieces, single or as a set.",
        image: "/images/photos/swings-park.webp",
        stages: serviceStages,
      },
      {
        slug: "indoor-soft-play",
        name: "Indoor soft play",
        summary: "Padded play zones for indoor spaces.",
        image: "/images/photos/softplay-green.webp",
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
    photo: "/images/photos/basketball-night.webp",
    photoAlt: "Outdoor basketball court under lights at night",
    services: [
      {
        slug: "court-systems",
        name: "Court systems",
        summary: "Complete courts: base, surface, markings, posts and fencing.",
        image: "/images/photos/basketball-campus.webp",
        stages: serviceStages,
      },
      {
        slug: "grounds-and-tracks",
        name: "Grounds and tracks",
        summary: "Playing fields and running tracks, levelled and marked.",
        image: "/images/photos/track-grandstand.webp",
        stages: serviceStages,
      },
      {
        slug: "bowling-machines",
        name: "Bowling machines",
        summary: "Cricket bowling machines for nets and academies.",
        image: "/images/photos/bowling-machine.webp",
        stages: serviceStages,
      },
      {
        slug: "nets-cages-poles",
        name: "Nets, cages and poles",
        summary: "Practice nets, cages and poles for every sport.",
        image: "/images/photos/cricket-nets-turf.webp",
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
    photo: "/images/photos/gym-room.webp",
    photoAlt: "Gym room with training machines",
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
    photo: "/images/photos/bench-park.webp",
    photoAlt: "Wooden park bench with a metal frame",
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
        image: "/images/photos/bench-timber.webp",
        stages: serviceStages,
      },
    ],
  },
];

export const totalServiceCount = serviceGroupConfigs.reduce(
  (sum, group) => sum + group.services.length,
  0,
);
