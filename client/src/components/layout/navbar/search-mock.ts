import type {
  SearchFilterType,
  SearchProductServiceItem,
  SearchProjectItem,
  SearchResponse,
  SearchShopItem,
} from "./types";

type MockCatalogEntry = SearchProductServiceItem & { tags: string[] };
type MockShopEntry = SearchShopItem & { tags: string[] };
type MockProjectEntry = SearchProjectItem & { tags: string[] };

const MOCK_CATALOG: readonly MockCatalogEntry[] = [
  {
    type: "product",
    title: "Cricket turf",
    subtitle: "Artificial turf · pitch and outfield",
    href: "/products/cricket",
    image: "/images/photos/cricket-nets-green.webp",
    tags: ["cricket", "turf", "pitch", "nets", "box cricket", "ground"],
  },
  {
    type: "service",
    title: "Cricket pitch installation",
    subtitle: "Design, build and handover",
    href: "/services/artificial-turf",
    image: "/images/photos/turf-closeup.webp",
    tags: ["cricket", "pitch", "installation", "turf", "build", "service"],
  },
  {
    type: "product",
    title: "Practice nets and cage",
    subtitle: "Nets, frames and mats",
    href: "/products/net-cage",
    image: "/images/photos/cricket-nets-turf.webp",
    tags: ["cricket", "nets", "cage", "practice", "training", "poles"],
  },
  {
    type: "product",
    title: "Football turf",
    subtitle: "5, 7 and 11-a-side synthetic grass",
    href: "/products/football",
    image: "/images/photos/football-corner.webp",
    tags: ["football", "turf", "soccer", "futsal", "ground"],
  },
  {
    type: "product",
    title: "Basketball court",
    subtitle: "PU, acrylic and court equipment",
    href: "/products/basketball",
    image: "/images/photos/basketball-campus.webp",
    tags: ["basketball", "court", "hoop", "pu", "acrylic", "outdoor"],
  },
  {
    type: "service",
    title: "PU and acrylic flooring",
    subtitle: "Outdoor courts and multi-sport surfaces",
    href: "/services/pu-and-acrylic",
    image: "/images/photos/tennis-cyan.webp",
    tags: ["pu", "acrylic", "flooring", "court", "tennis", "basketball"],
  },
  {
    type: "product",
    title: "Tennis court",
    subtitle: "Hard and cushioned acrylic courts",
    href: "/products/tennis",
    image: "/images/photos/tennis-blue.webp",
    tags: ["tennis", "court", "acrylic", "net"],
  },
  {
    type: "product",
    title: "Badminton court",
    subtitle: "Synthetic mat and wooden hall flooring",
    href: "/products/badminton",
    image: "/images/photos/badminton-hall.webp",
    tags: ["badminton", "mat", "vinyl", "wooden", "indoor", "flooring"],
  },
  {
    type: "service",
    title: "Outdoor playground equipment",
    subtitle: "Slides, swings and HDPE play units",
    href: "/services/outdoor-playground",
    image: "/images/photos/swings-park.webp",
    tags: ["playground", "slides", "swings", "kids", "play", "hdpe", "school"],
  },
  {
    type: "product",
    title: "Gym flooring and mats",
    subtitle: "Shock-absorbent rubber and gym mats",
    href: "/products/gym-mat",
    image: "/images/photos/gym-floor.webp",
    tags: ["gym", "flooring", "mat", "rubber", "epdm", "fitness"],
  },
  {
    type: "service",
    title: "EPDM and rubber flooring",
    subtitle: "Safe play areas and jogging tracks",
    href: "/services/epdm-and-rubber",
    image: "/images/photos/rubber-tiles.webp",
    tags: ["epdm", "rubber", "flooring", "track", "playground", "safety"],
  },
  {
    type: "service",
    title: "Court systems",
    subtitle: "Complete bases, surfacing, poles and lines",
    href: "/services/court-systems",
    image: "/images/photos/track-lanes.webp",
    tags: ["court", "multi sport", "track", "athletics", "service"],
  },
  {
    type: "service",
    title: "Outdoor gym equipment",
    subtitle: "Open-air fitness stations for parks",
    href: "/services/outdoor-gym",
    image: "/images/photos/rubber-tiles-gym.webp",
    tags: ["gym", "outdoor", "fitness", "park", "open gym"],
  },
  {
    type: "service",
    title: "School and outdoor furniture",
    subtitle: "Benches, desks and campus seating",
    href: "/services/outdoor-furniture",
    image: "/images/photos/bench-park.webp",
    tags: ["furniture", "bench", "school", "outdoor", "seating"],
  },
  {
    type: "product",
    title: "Bowling machine",
    subtitle: "Practice machines for nets and academies",
    href: "/products/bowling-machine",
    image: "/images/photos/bowling-machine.webp",
    tags: ["cricket", "bowling", "machine", "training", "academy"],
  },
];

const MOCK_SHOP: readonly MockShopEntry[] = [
  {
    title: "Dry-fit team jersey",
    subtitle: "Breathable team T-shirt · blue",
    price: 54900,
    href: "/shop/t-shirts/team-t-shirt-blue",
    image: "/images/photos/polo-blue.webp",
    tags: ["jersey", "t-shirt", "tshirt", "team", "cricket", "football", "blue"],
  },
  {
    title: "Full-sleeve match jersey",
    subtitle: "Team kit · red",
    price: 69900,
    href: "/shop/t-shirts/team-t-shirt-red",
    image: "/images/photos/polo-red.webp",
    tags: ["jersey", "t-shirt", "tshirt", "cricket", "match", "red", "kit"],
  },
  {
    title: "Cotton training tee",
    subtitle: "Everyday sports tee · green",
    price: 34900,
    href: "/shop/t-shirts/team-t-shirt-green",
    image: "/images/photos/tee-green.webp",
    tags: ["jersey", "t-shirt", "tshirt", "training", "green", "team"],
  },
  {
    title: "Winner cup trophy",
    subtitle: "Metal cup with base",
    price: 89900,
    href: "/shop/trophies/winner-trophy",
    image: "/images/photos/trophy-cup.webp",
    tags: ["trophy", "trophies", "cup", "award", "medal", "cricket", "event"],
  },
];

// Kept empty until real published project records come from GET /api/search.
const MOCK_PROJECTS: readonly MockProjectEntry[] = [];

const MOCK_SUGGESTIONS: readonly string[] = [
  "cricket turf",
  "cricket practice nets",
  "cricket pitch cover",
  "football turf",
  "team jerseys",
  "basketball court",
  "playground slides",
  "gym flooring",
  "badminton mat",
  "trophies and medals",
  "outdoor furniture",
  "school playground",
];

function scoreItem(title: string, subtitle: string, tags: string[], q: string) {
  const t = title.toLowerCase();
  const s = subtitle.toLowerCase();
  if (t.startsWith(q)) return 100;
  if (t.includes(` ${q}`)) return 80;
  if (t.includes(q)) return 65;
  if (tags.some((tag) => tag.startsWith(q))) return 55;
  if (tags.some((tag) => tag.includes(q))) return 40;
  if (s.includes(q)) return 30;
  return 0;
}

export function runMockSearch(
  rawQuery: string,
  type: SearchFilterType = "all",
  limit = 8,
): SearchResponse {
  const q = rawQuery.trim().slice(0, 80).toLowerCase();
  if (q.length < 2) {
    return {
      q: rawQuery.trim().slice(0, 80),
      suggestions: [],
      groups: { productsServices: [], shop: [], projects: [] },
      total: 0,
    };
  }

  const matchedCatalog = MOCK_CATALOG.filter((item) =>
    type === "all"
      ? true
      : type === "product" || type === "service"
        ? item.type === type
        : false,
  )
    .map((item) => ({
      item,
      score: scoreItem(item.title, item.subtitle, item.tags, q),
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => ({
      type: item.type,
      title: item.title,
      subtitle: item.subtitle,
      href: item.href,
      image: item.image,
    }));

  const matchedShop =
    type === "all" || type === "shop"
      ? MOCK_SHOP.map((item) => ({
          item,
          score: scoreItem(item.title, item.subtitle ?? "", item.tags, q),
        }))
          .filter((entry) => entry.score > 0)
          .sort((a, b) => b.score - a.score)
          .map(({ item }) => ({
            title: item.title,
            subtitle: item.subtitle,
            price: item.price,
            href: item.href,
            image: item.image,
          }))
      : [];

  const matchedProjects =
    type === "all" || type === "project"
      ? MOCK_PROJECTS.map((item) => ({
          item,
          score: scoreItem(item.title, item.subtitle, item.tags, q),
        }))
          .filter((entry) => entry.score > 0)
          .sort((a, b) => b.score - a.score)
          .map(({ item }) => ({
            title: item.title,
            subtitle: item.subtitle,
            href: item.href,
            image: item.image,
          }))
      : [];

  const suggestions = MOCK_SUGGESTIONS.filter((s) => s.includes(q)).slice(0, 3);
  const total =
    matchedCatalog.length + matchedShop.length + matchedProjects.length;

  return {
    q: rawQuery.trim().slice(0, 80),
    suggestions:
      suggestions.length > 0
        ? suggestions
        : total > 0
          ? [q]
          : [],
    groups: {
      productsServices: matchedCatalog.slice(
        0,
        type === "all" ? 3 : Math.min(limit, 8),
      ),
      shop: matchedShop.slice(0, type === "all" ? 2 : Math.min(limit, 8)),
      projects: matchedProjects.slice(0, type === "all" ? 2 : Math.min(limit, 8)),
    },
    total,
  };
}
