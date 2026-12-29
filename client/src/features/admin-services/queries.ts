import type {
  AdminService,
  ServiceGroupInfo,
  ServicesSummary,
} from "@/features/admin-services/types";

export const SERVICE_GROUPS: ServiceGroupInfo[] = [
  {
    slug: "surfaces",
    name: "Surfaces and flooring",
    description: "Artificial turf, acrylic, PU, EPDM, wooden, and vinyl floors",
  },
  {
    slug: "play",
    name: "Play equipment",
    description: "Outdoor playgrounds, HDPE systems, slides, and indoor soft play",
  },
  {
    slug: "courts",
    name: "Courts, grounds and training",
    description: "Full court systems, running tracks, cages, and nets",
  },
  {
    slug: "fitness",
    name: "Fitness",
    description: "Outdoor gym equipment and open-air fitness zones",
  },
  {
    slug: "furniture",
    name: "Furniture",
    description: "School classroom desks, benches, and outdoor seating",
  },
];

export const SERVICE_IMAGE_PRESETS = [
  { label: "Football", src: "/images/catalogue/football.jpg" },
  { label: "Basketball", src: "/images/catalogue/basketball.jpg" },
  { label: "Playground", src: "/images/catalogue/playground.jpg" },
  { label: "Cricket", src: "/images/catalogue/cricket.jpg" },
  { label: "Wooden", src: "/images/catalogue/wooden.jpg" },
  { label: "Athletics", src: "/images/catalogue/athletics.jpg" },
] as const;

// Sample services matching public catalogue until the backend API is ready.
const INITIAL_SERVICES: AdminService[] = [
  {
    id: "svc-artificial-turf",
    slug: "artificial-turf",
    name: "Artificial turf",
    groupSlug: "surfaces",
    groupName: "Surfaces and flooring",
    summary: "Turf for sport, landscaping and play areas.",
    image: "/images/catalogue/football.jpg",
    status: "published",
    sortOrder: 1,
    featured: true,
    updatedAt: "2026-12-22T10:30:00Z",
  },
  {
    id: "svc-pu-and-acrylic",
    slug: "pu-and-acrylic",
    name: "PU and acrylic flooring",
    groupSlug: "surfaces",
    groupName: "Surfaces and flooring",
    summary: "Cushioned, coloured courts with sharp lines.",
    image: "/images/menu-courts.jpg",
    status: "published",
    sortOrder: 2,
    featured: true,
    updatedAt: "2026-12-21T11:15:00Z",
  },
  {
    id: "svc-epdm-and-rubber",
    slug: "epdm-and-rubber",
    name: "EPDM and rubber flooring",
    groupSlug: "surfaces",
    groupName: "Surfaces and flooring",
    summary: "Soft, safe surfaces for play areas and tracks.",
    image: "/images/catalogue/playground.jpg",
    status: "published",
    sortOrder: 3,
    featured: true,
    updatedAt: "2026-12-20T09:40:00Z",
  },
  {
    id: "svc-wooden-flooring",
    slug: "wooden-flooring",
    name: "Wooden flooring",
    groupSlug: "surfaces",
    groupName: "Surfaces and flooring",
    summary: "Sprung wooden floors for indoor sport.",
    image: "/images/catalogue/wooden.jpg",
    status: "published",
    sortOrder: 4,
    featured: false,
    updatedAt: "2026-12-19T14:20:00Z",
  },
  {
    id: "svc-vinyl-and-synthetic",
    slug: "vinyl-and-synthetic",
    name: "Vinyl and synthetic",
    groupSlug: "surfaces",
    groupName: "Surfaces and flooring",
    summary: "Quick-to-lay flooring for halls.",
    image: "/images/catalogue/badminton.jpg",
    status: "published",
    sortOrder: 5,
    featured: false,
    updatedAt: "2026-12-18T16:10:00Z",
  },
  {
    id: "svc-flex-life-tiles",
    slug: "flex-life-tiles",
    name: "Flex Life tiles",
    groupSlug: "surfaces",
    groupName: "Surfaces and flooring",
    summary: "Click-together tiles for courts and terraces.",
    image: "/images/catalogue/tennis.jpg",
    status: "published",
    sortOrder: 6,
    featured: false,
    updatedAt: "2026-12-17T12:00:00Z",
  },
  {
    id: "svc-mats",
    slug: "mats",
    name: "Mats",
    groupSlug: "surfaces",
    groupName: "Surfaces and flooring",
    summary: "Mats for gyms, combat sports and play.",
    image: "/images/catalogue/badminton.jpg",
    status: "published",
    sortOrder: 7,
    featured: false,
    updatedAt: "2026-12-16T08:50:00Z",
  },
  {
    id: "svc-outdoor-playground",
    slug: "outdoor-playground",
    name: "Outdoor playground equipment",
    groupSlug: "play",
    groupName: "Play equipment",
    summary: "Climbing, sliding and swinging for every age.",
    image: "/images/catalogue/playground.jpg",
    status: "published",
    sortOrder: 8,
    featured: true,
    updatedAt: "2026-12-15T15:30:00Z",
  },
  {
    id: "svc-hdpe-play-systems",
    slug: "hdpe-play-systems",
    name: "HDPE play systems",
    groupSlug: "play",
    groupName: "Play equipment",
    summary: "Strong, colourful play units for open spaces.",
    image: "/images/catalogue/playground.jpg",
    status: "published",
    sortOrder: 9,
    featured: false,
    updatedAt: "2026-12-14T10:05:00Z",
  },
  {
    id: "svc-slides-swings-seesaws",
    slug: "slides-swings-seesaws",
    name: "Slides, swings and seesaws",
    groupSlug: "play",
    groupName: "Play equipment",
    summary: "Single pieces for small and large spaces.",
    image: "/images/catalogue/playground.jpg",
    status: "published",
    sortOrder: 10,
    featured: false,
    updatedAt: "2026-12-13T13:45:00Z",
  },
  {
    id: "svc-indoor-soft-play",
    slug: "indoor-soft-play",
    name: "Indoor soft play",
    groupSlug: "play",
    groupName: "Play equipment",
    summary: "Padded play zones for young children.",
    image: "/images/catalogue/playground.jpg",
    status: "draft",
    sortOrder: 11,
    featured: false,
    updatedAt: "2026-12-12T09:15:00Z",
  },
  {
    id: "svc-court-systems",
    slug: "court-systems",
    name: "Court systems",
    groupSlug: "courts",
    groupName: "Courts, grounds and training",
    summary: "Complete courts with surface, lines and posts.",
    image: "/images/catalogue/basketball.jpg",
    status: "published",
    sortOrder: 12,
    featured: true,
    updatedAt: "2026-12-11T17:00:00Z",
  },
  {
    id: "svc-grounds-and-tracks",
    slug: "grounds-and-tracks",
    name: "Grounds and tracks",
    groupSlug: "courts",
    groupName: "Courts, grounds and training",
    summary: "Levelled grounds and running tracks.",
    image: "/images/catalogue/athletics.jpg",
    status: "published",
    sortOrder: 13,
    featured: false,
    updatedAt: "2026-12-10T11:25:00Z",
  },
  {
    id: "svc-bowling-machines",
    slug: "bowling-machines",
    name: "Bowling machines",
    groupSlug: "courts",
    groupName: "Courts, grounds and training",
    summary: "Supply, setup and training for your staff.",
    image: "/images/catalogue/cricket.jpg",
    status: "published",
    sortOrder: 14,
    featured: false,
    updatedAt: "2026-12-09T14:50:00Z",
  },
  {
    id: "svc-nets-cages-poles",
    slug: "nets-cages-poles",
    name: "Nets, cages and poles",
    groupSlug: "courts",
    groupName: "Courts, grounds and training",
    summary: "Structure and netting for safe practice.",
    image: "/images/catalogue/cricket.jpg",
    status: "published",
    sortOrder: 15,
    featured: false,
    updatedAt: "2026-12-08T10:35:00Z",
  },
  {
    id: "svc-outdoor-gym",
    slug: "outdoor-gym",
    name: "Outdoor gym equipment",
    groupSlug: "fitness",
    groupName: "Fitness",
    summary: "Gym equipment made to stay outdoors.",
    image: "/images/catalogue/playground.jpg",
    status: "published",
    sortOrder: 16,
    featured: false,
    updatedAt: "2026-12-07T12:10:00Z",
  },
  {
    id: "svc-school-furniture",
    slug: "school-furniture",
    name: "School furniture",
    groupSlug: "furniture",
    groupName: "Furniture",
    summary: "Desks, benches and storage for classrooms.",
    image: "/images/hero-campus.jpg",
    status: "hidden",
    sortOrder: 17,
    featured: false,
    updatedAt: "2026-12-06T15:20:00Z",
  },
  {
    id: "svc-outdoor-furniture",
    slug: "outdoor-furniture",
    name: "Outdoor furniture",
    groupSlug: "furniture",
    groupName: "Furniture",
    summary: "Benches and seating for open areas.",
    image: "/images/hero-campus.jpg",
    status: "published",
    sortOrder: 18,
    featured: false,
    updatedAt: "2026-12-05T09:00:00Z",
  },
];

export async function getAdminServices(): Promise<AdminService[]> {
  return [...INITIAL_SERVICES].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getAdminServiceById(
  id: string,
): Promise<AdminService | null> {
  return (
    INITIAL_SERVICES.find((item) => item.id === id || item.slug === id) ?? null
  );
}

export function computeServicesSummary(
  services: AdminService[],
): ServicesSummary {
  let publishedCount = 0;
  let hiddenOrDraftCount = 0;
  let featuredCount = 0;

  for (const service of services) {
    if (service.status === "published") publishedCount += 1;
    else hiddenOrDraftCount += 1;
    if (service.featured) featuredCount += 1;
  }

  return {
    total: services.length,
    publishedCount,
    hiddenOrDraftCount,
    featuredCount,
  };
}
