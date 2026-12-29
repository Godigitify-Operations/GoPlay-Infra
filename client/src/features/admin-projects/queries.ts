import type {
  AdminProject,
  ProjectSegmentInfo,
  ProjectsSummary,
} from "@/features/admin-projects/types";

export const PROJECT_SEGMENTS: ProjectSegmentInfo[] = [
  {
    slug: "schools",
    name: "Schools",
    description: "Campuses, colleges, and school playgrounds",
  },
  {
    slug: "academies",
    name: "Academies",
    description: "Coaching centres, clubs, and training arenas",
  },
  {
    slug: "societies",
    name: "Societies",
    description: "Housing societies, rooftops, hotels, and resorts",
  },
  {
    slug: "public",
    name: "Public spaces",
    description: "Parks, municipal grounds, and jogging tracks",
  },
  {
    slug: "homes",
    name: "Homes",
    description: "Private backyards, terraces, and practice lanes",
  },
];

export const PROJECT_IMAGE_PRESETS = [
  { label: "Football", src: "/images/catalogue/football.jpg" },
  { label: "Cricket", src: "/images/catalogue/cricket.jpg" },
  { label: "Basketball", src: "/images/catalogue/basketball.jpg" },
  { label: "Playground", src: "/images/catalogue/playground.jpg" },
  { label: "Badminton", src: "/images/catalogue/badminton.jpg" },
  { label: "Athletics", src: "/images/catalogue/athletics.jpg" },
] as const;

// Sample project entries until the backend API is ready (replace with confirmed real builds).
const INITIAL_PROJECTS: AdminProject[] = [
  {
    id: "proj-school-football-turf",
    slug: "sample-school-football-turf",
    title: "School football turf",
    segmentSlug: "schools",
    segmentName: "Schools",
    city: "Location to be added",
    sport: "Football",
    surface: "Artificial turf",
    size: "40 × 20 m",
    summary: "Levelled base with drainage, artificial turf with line marking, and goal posts.",
    image: "/images/catalogue/football.jpg",
    status: "published",
    sortOrder: 1,
    featured: true,
    updatedAt: "2026-12-22T10:30:00Z",
  },
  {
    id: "proj-society-multi-sport-court",
    slug: "sample-society-multi-sport-court",
    title: "Society multi-sport court",
    segmentSlug: "societies",
    segmentName: "Societies",
    city: "Location to be added",
    sport: "Multi-sport",
    surface: "Acrylic flooring",
    size: "30 × 18 m",
    summary: "Acrylic court surface with lines for three sports, perimeter fencing, and posts.",
    image: "/images/catalogue/basketball.jpg",
    status: "published",
    sortOrder: 2,
    featured: true,
    updatedAt: "2026-12-20T14:15:00Z",
  },
  {
    id: "proj-park-playground",
    slug: "sample-park-playground",
    title: "Park playground",
    segmentSlug: "public",
    segmentName: "Public spaces",
    city: "Location to be added",
    sport: "Playground",
    surface: "EPDM rubber",
    size: "22 × 14 m",
    summary: "Rubber safety surface with slides, swings, and outdoor park benches.",
    image: "/images/catalogue/playground.jpg",
    status: "published",
    sortOrder: 3,
    featured: true,
    updatedAt: "2026-12-18T09:00:00Z",
  },
  {
    id: "proj-academy-cricket-nets",
    slug: "sample-academy-cricket-nets",
    title: "Academy cricket practice lanes",
    segmentSlug: "academies",
    segmentName: "Academies",
    city: "Location to be added",
    sport: "Cricket",
    surface: "Cricket turf",
    size: "25 × 12 m",
    summary: "Multi-lane framed net cage with dense artificial pitch turf.",
    image: "/images/catalogue/cricket.jpg",
    status: "draft",
    sortOrder: 4,
    featured: false,
    updatedAt: "2026-12-14T16:40:00Z",
  },
  {
    id: "proj-indoor-badminton-hall",
    slug: "sample-indoor-badminton-hall",
    title: "Indoor badminton court floor",
    segmentSlug: "academies",
    segmentName: "Academies",
    city: "Location to be added",
    sport: "Badminton",
    surface: "Vinyl / synthetic",
    size: "13.4 × 6.1 m",
    summary: "Cushioned indoor court mat with crisp line markings and net posts.",
    image: "/images/catalogue/badminton.jpg",
    status: "hidden",
    sortOrder: 5,
    featured: false,
    updatedAt: "2026-12-10T11:20:00Z",
  },
  {
    id: "proj-terrace-practice-lane",
    slug: "sample-terrace-practice-lane",
    title: "Terrace multi-play zone",
    segmentSlug: "homes",
    segmentName: "Homes",
    city: "Location to be added",
    sport: "Multi-sport",
    surface: "Artificial turf",
    size: "12 × 6 m",
    summary: "Compact terrace sports turf with safety netting for daily home practice.",
    image: "/images/catalogue/athletics.jpg",
    status: "draft",
    sortOrder: 6,
    featured: false,
    updatedAt: "2026-12-06T08:45:00Z",
  },
];

export async function getAdminProjects(): Promise<AdminProject[]> {
  return [...INITIAL_PROJECTS].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getAdminProjectById(
  id: string,
): Promise<AdminProject | null> {
  return (
    INITIAL_PROJECTS.find((item) => item.id === id || item.slug === id) ?? null
  );
}

export function computeProjectsSummary(
  projects: AdminProject[],
): ProjectsSummary {
  let publishedCount = 0;
  let hiddenOrDraftCount = 0;
  let featuredCount = 0;

  for (const project of projects) {
    if (project.status === "published") publishedCount += 1;
    else hiddenOrDraftCount += 1;
    if (project.featured) featuredCount += 1;
  }

  return {
    total: projects.length,
    publishedCount,
    hiddenOrDraftCount,
    featuredCount,
  };
}
