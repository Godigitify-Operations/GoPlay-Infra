import { cacheLife, cacheTag } from "next/cache";

import type { IndustryColor } from "./industries";

export type ProjectIndustryRef = {
  slug: string;
  name?: string;
  short: string;
  color: IndustryColor;
};

export type ProjectCardItem = {
  slug: string;
  no: string;
  name: string;
  tagline: string;
  city: string;
  state: string;
  handedOver: string;
  surface: string;
  sizeText?: string | null;
  sports: readonly { slug: string; name: string }[];
  industry: ProjectIndustryRef;
  cover: string;
  coverAlt: string;
  before?: string | null;
  beforeAlt?: string | null;
  isFeatured?: boolean;
  featuredOrder?: number | null;
  publishedAt: string;
  updatedAt?: string;
  isSample?: boolean;
};

export type ProjectNavPayload = {
  items: readonly {
    slug: string;
    name: string;
    city: string;
    industry: ProjectIndustryRef;
    cover: string;
    coverAlt: string;
  }[];
  industries: readonly { slug: string; short: string; color: IndustryColor }[];
};

export type ProjectCityChip = {
  slug: string;
  name: string;
};

export type ProjectSportTile = {
  slug: string;
  name: string;
  image: string;
  imageAlt: string;
};

export type ProjectSpotlight = ProjectCardItem & {
  briefSummary?: string | null;
  durationText?: string | null;
};

export type ProjectHubPayload = {
  featured: readonly ProjectCardItem[];
  stats: {
    projects: number;
    cities: number;
    sports: number;
    surfaces: number;
  };
  cities: readonly ProjectCityChip[];
  spotlight: ProjectSpotlight | null;
  sportTiles: readonly ProjectSportTile[];
  filters: {
    industries: readonly { slug: string; short: string }[];
    sports: readonly { slug: string; name: string }[];
    cities: readonly string[];
  };
};

export type ProjectListPayload = {
  items: readonly ProjectCardItem[];
  total: number;
  page: number;
  per: number;
};

export type ProjectBriefPoint = {
  title: string;
  line: string;
};

export type ProjectStep = {
  timeLabel: string;
  title: string;
  line: string;
  photo: string;
  photoAlt: string;
};

export type ProjectPhoto = {
  url: string;
  alt: string;
  w?: number;
  h?: number;
};

export type ProjectNeighbour = {
  slug: string;
  name: string;
  city: string;
  handedOver: string;
  industry: ProjectIndustryRef;
  cover: string;
  coverAlt: string;
};

export type ProjectDetailPayload = {
  project: ProjectCardItem & {
    durationText?: string | null;
    briefSummary?: string | null;
    seoTitle: string;
    seoDescription: string;
  };
  brief: readonly ProjectBriefPoint[];
  steps: readonly ProjectStep[];
  photos: readonly ProjectPhoto[];
  photoCount: number;
  prev: ProjectNeighbour | null;
  next: ProjectNeighbour | null;
  similar: readonly ProjectNeighbour[];
  index: number;
  total: number;
};

const API_BASE =
  process.env.API_URL?.replace(/\/$/, "") ||
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "";

type SeedProjectRecord = ProjectCardItem & {
  durationText?: string | null;
  briefSummary?: string | null;
  isSpotlight?: boolean;
  brief: readonly ProjectBriefPoint[];
  steps: readonly ProjectStep[];
  photos: readonly ProjectPhoto[];
};

const SEED_PROJECTS: readonly SeedProjectRecord[] = [
  {
    slug: "sample-school-football-turf",
    no: "01",
    name: "School football turf",
    tagline: "A full-size turf for PE classes and inter-house matches.",
    city: "Jaipur",
    state: "Rajasthan",
    handedOver: "Mar 2025",
    surface: "Artificial turf",
    sizeText: "18,000 sq ft",
    durationText: "Six weeks",
    sports: [{ slug: "football", name: "Football" }],
    industry: {
      slug: "schools-and-colleges",
      name: "Schools and colleges",
      short: "Schools",
      color: "#0033B8",
    },
    cover: "/images/photos/football-corner.webp",
    coverAlt: "Corner of a green artificial turf football pitch with a goal",
    before: "/images/photos/football-corner-before.webp",
    beforeAlt: "The same football pitch shown as bare, dry ground",
    isFeatured: true,
    isSpotlight: true,
    featuredOrder: 1,
    publishedAt: "2025-03-15",
    updatedAt: "2025-03-15",
    isSample: true,
    briefSummary:
      "A school in Jaipur wanted one proper ground for sport. We levelled the base, laid artificial turf with stitched lines and fenced the field.",
    brief: [
      {
        title: "One ground, many uses",
        line: "PE classes, football practice and inter-house matches, all on the same field.",
      },
      {
        title: "Done in the holidays",
        line: "All work had to finish inside the summer break, so no class was missed.",
      },
      {
        title: "Easy to look after",
        line: "School staff needed a surface they could keep clean with simple tools.",
      },
    ],
    steps: [
      {
        timeLabel: "Week 1",
        title: "Site check",
        line: "Levels, drainage and pitch size marked with the school.",
        photo: "/images/photos/bare-field.webp",
        photoAlt: "Dry, open field before any sports surface",
      },
      {
        timeLabel: "Weeks 2–3",
        title: "Base and drains",
        line: "Loose soil out, base levelled and compacted, edge drains in.",
        photo: "/images/photos/bare-dirt.webp",
        photoAlt: "Dirt path around a dry field",
      },
      {
        timeLabel: "Weeks 4–5",
        title: "Turf laid",
        line: "Rolls joined, filled and brushed. Football lines stitched in.",
        photo: "/images/photos/turf-rolls.webp",
        photoAlt: "Rolls of artificial turf",
      },
      {
        timeLabel: "Week 6",
        title: "Handover",
        line: "Fencing and goals up, and a care walk-through for the PE team.",
        photo: "/images/photos/football-stand.webp",
        photoAlt: "Artificial turf football pitch beside a covered stand",
      },
    ],
    photos: [
      {
        url: "/images/photos/football-corner.webp",
        alt: "Corner of a green artificial turf football pitch with a goal",
      },
      {
        url: "/images/photos/football-wide.webp",
        alt: "Artificial turf football ground with a spectator stand",
      },
      {
        url: "/images/photos/turf-closeup.webp",
        alt: "Close-up of artificial turf fibres",
      },
      {
        url: "/images/photos/bare-field.webp",
        alt: "Dry, open field before any sports surface",
      },
      {
        url: "/images/photos/football-five-a-side.webp",
        alt: "Five-a-side football match on a floodlit turf",
      },
      {
        url: "/images/photos/football-five-a-side.webp",
        alt: "Five-a-side football match on a floodlit turf",
      },
    ],
  },
  {
    slug: "sample-society-basketball-court",
    no: "02",
    name: "Society basketball court",
    tagline: "One court, three sports, lit for evening games.",
    city: "Gurugram",
    state: "Haryana",
    handedOver: "Jan 2025",
    surface: "PU / acrylic",
    sizeText: "4,200 sq ft",
    durationText: "Four weeks",
    sports: [
      { slug: "basketball", name: "Basketball" },
      { slug: "badminton", name: "Badminton" },
    ],
    industry: {
      slug: "builders-and-societies",
      name: "Builders and societies",
      short: "Societies",
      color: "#00A9E0",
    },
    cover: "/images/photos/basketball-campus.webp",
    coverAlt: "Blue outdoor basketball court on a campus",
    before: "/images/photos/basketball-campus-before.webp",
    beforeAlt: "The same basketball court shown with a broken, weedy surface",
    isFeatured: true,
    featuredOrder: 4,
    publishedAt: "2025-01-20",
    updatedAt: "2025-01-20",
    isSample: true,
    briefSummary:
      "A residential society needed a bright, low-upkeep shared court suited for evening basketball and badminton games.",
    brief: [
      {
        title: "Compact multi-sport",
        line: "Shared markings fitted cleanly within the existing concrete slab.",
      },
      {
        title: "Evening ready",
        line: "High-contrast acrylic colour zones lit evenly for after-work matches.",
      },
      {
        title: "Low noise & upkeep",
        line: "Smooth cushioned surface easy for housekeeping staff to rinse clean.",
      },
    ],
    steps: [
      {
        timeLabel: "Week 1",
        title: "Slab check",
        line: "Cracks, slopes and drainage points mapped across the court.",
        photo: "/images/photos/bare-court.webp",
        photoAlt: "Bare concrete slab on open ground",
      },
      {
        timeLabel: "Week 2",
        title: "Base repair",
        line: "Expansion joints sealed, surface levelled and primed.",
        photo: "/images/photos/bare-plot.webp",
        photoAlt: "Empty, uneven plot of land",
      },
      {
        timeLabel: "Week 3",
        title: "Acrylic layers",
        line: "Cushion coats, colour coats and crisp multi-sport lines applied.",
        photo: "/images/photos/basketball-blue-circle.webp",
        photoAlt: "Blue painted key on an outdoor basketball court",
      },
      {
        timeLabel: "Week 4",
        title: "Lights & handover",
        line: "Hoops, nets and LED fixtures tested for evening play.",
        photo: "/images/photos/basketball-night.webp",
        photoAlt: "Outdoor basketball court under lights at night",
      },
    ],
    photos: [
      {
        url: "/images/photos/basketball-campus.webp",
        alt: "Blue outdoor basketball court on a campus",
      },
      {
        url: "/images/photos/basketball-night.webp",
        alt: "Outdoor basketball court under lights at night",
      },
      {
        url: "/images/photos/bare-court.webp",
        alt: "Bare concrete slab on open ground",
      },
      {
        url: "/images/photos/basketball-rain.webp",
        alt: "Green outdoor basketball court beside a red building",
      },
      {
        url: "/images/photos/tennis-towers.webp",
        alt: "Fenced tennis courts beside residential towers",
      },
    ],
  },
  {
    slug: "sample-academy-tennis-courts",
    no: "03",
    name: "Academy tennis courts",
    tagline: "Two match-ready courts for daily coaching batches.",
    city: "Pune",
    state: "Maharashtra",
    handedOver: "Nov 2024",
    surface: "Acrylic hard court",
    sizeText: "2 courts",
    durationText: "Five weeks",
    sports: [{ slug: "tennis", name: "Tennis" }],
    industry: {
      slug: "sports-academies",
      name: "Sports academies",
      short: "Academies",
      color: "#1B9800",
    },
    cover: "/images/photos/tennis-blue.webp",
    coverAlt: "Blue and green hard tennis courts beside trees",
    before: "/images/photos/tennis-blue-before.webp",
    beforeAlt: "The same tennis courts shown with a broken, weedy surface",
    isFeatured: true,
    featuredOrder: 2,
    publishedAt: "2024-11-12",
    updatedAt: "2024-11-12",
    isSample: true,
    briefSummary:
      "Built for a coaching academy running morning and evening batches with consistent bounce, firm grip and low glare.",
    brief: [
      {
        title: "True ball bounce",
        line: "Even multi-layer acrylic pace suited for daily match drills.",
      },
      {
        title: "Side-by-side bays",
        line: "Generous run-off clearances so two batches train together safely.",
      },
      {
        title: "All-weather drainage",
        line: "Precision slope drains rain water quickly between sessions.",
      },
    ],
    steps: [
      {
        timeLabel: "Week 1",
        title: "Layout & survey",
        line: "Court orientation set to reduce low morning and evening sun glare.",
        photo: "/images/photos/bare-plot.webp",
        photoAlt: "Empty, uneven plot of land",
      },
      {
        timeLabel: "Weeks 2–3",
        title: "Base & slope",
        line: "Sub-base compacted and asphalt layer graded for drainage.",
        photo: "/images/photos/bare-court.webp",
        photoAlt: "Bare concrete slab on open ground",
      },
      {
        timeLabel: "Week 4",
        title: "Acrylic surfacing",
        line: "Resurfacer, colour coats and regulation white lines painted.",
        photo: "/images/photos/tennis-cyan.webp",
        photoAlt: "Bright blue outdoor hard tennis court",
      },
      {
        timeLabel: "Week 5",
        title: "Posts & handover",
        line: "Net posts, windscreens and fencing signed off with coaches.",
        photo: "/images/photos/tennis-net.webp",
        photoAlt: "Tennis net and post on a blue hard court",
      },
    ],
    photos: [
      {
        url: "/images/photos/tennis-blue.webp",
        alt: "Blue and green hard tennis courts beside trees",
      },
      {
        url: "/images/photos/tennis-net.webp",
        alt: "Tennis net and post on a blue hard court",
      },
      {
        url: "/images/photos/tennis-cyan.webp",
        alt: "Bright blue outdoor hard tennis court",
      },
      {
        url: "/images/photos/bare-plot.webp",
        alt: "Empty, uneven plot of land",
      },
    ],
  },
  {
    slug: "sample-campus-running-track",
    no: "04",
    name: "Campus running track",
    tagline: "A 400 m track for sports day and morning runs.",
    city: "Lucknow",
    state: "Uttar Pradesh",
    handedOver: "Aug 2024",
    surface: "PU synthetic track",
    sizeText: "400 m",
    durationText: "Eight weeks",
    sports: [{ slug: "running", name: "Running" }],
    industry: {
      slug: "municipal-and-government",
      name: "Municipal and government",
      short: "Public",
      color: "#E6222E",
    },
    cover: "/images/photos/track-lanes.webp",
    coverAlt: "Numbered lanes on a red synthetic running track",
    before: "/images/photos/track-lanes-before.webp",
    beforeAlt: "The same running track shown as dry ground",
    isFeatured: true,
    featuredOrder: 3,
    publishedAt: "2024-08-22",
    updatedAt: "2024-08-22",
    isSample: true,
    briefSummary:
      "All-weather cushioned running lanes designed for heavy daily community use, athletics drills and annual campus meets.",
    brief: [
      {
        title: "Joint-friendly cushion",
        line: "Shock-absorbing PU layers built for sprints and long morning runs.",
      },
      {
        title: "Clear lane marking",
        line: "Crisp weather-resistant lane lines and stagger marks.",
      },
      {
        title: "Built for heavy footfall",
        line: "UV-stable top coat suited for open daily public access.",
      },
    ],
    steps: [
      {
        timeLabel: "Weeks 1–2",
        title: "Survey & levelling",
        line: "Oval geometry, kerbing and inner drain channels marked out.",
        photo: "/images/photos/bare-dirt.webp",
        photoAlt: "Dirt path around a dry field",
      },
      {
        timeLabel: "Weeks 3–4",
        title: "Sub-base & asphalt",
        line: "Multi-layer base compacted to exact level tolerances.",
        photo: "/images/photos/bare-field.webp",
        photoAlt: "Dry, open field before any sports surface",
      },
      {
        timeLabel: "Weeks 5–7",
        title: "PU track laid",
        line: "Cushion mat and textured red top coat poured seamlessly.",
        photo: "/images/photos/track-closeup.webp",
        photoAlt: "Close-up of lane numbers on a red running track",
      },
      {
        timeLabel: "Week 8",
        title: "Marking & handover",
        line: "Lane numbers, start lines and handover inspection completed.",
        photo: "/images/photos/track-grandstand.webp",
        photoAlt: "Red running track in front of a grandstand",
      },
    ],
    photos: [
      {
        url: "/images/photos/track-lanes.webp",
        alt: "Numbered lanes on a red synthetic running track",
      },
      {
        url: "/images/photos/bare-dirt.webp",
        alt: "Dirt path around a dry field",
      },
      {
        url: "/images/photos/track-curve.webp",
        alt: "Curved lanes of a red running track",
      },
      {
        url: "/images/photos/track-numbers.webp",
        alt: "Start line numbers on a red running track",
      },
    ],
  },
  {
    slug: "sample-park-playground",
    no: "05",
    name: "Park playground",
    tagline: "Soft, colourful play zone for a busy city park.",
    city: "Indore",
    state: "Madhya Pradesh",
    handedOver: "Feb 2025",
    surface: "EPDM flooring",
    sizeText: "3,000 sq ft",
    durationText: "Three weeks",
    sports: [{ slug: "play-areas", name: "Play areas" }],
    industry: {
      slug: "municipal-and-government",
      name: "Municipal and government",
      short: "Public",
      color: "#E6222E",
    },
    cover: "/images/photos/playground-park-india.webp",
    coverAlt: "Playground slide tower in a public park",
    isFeatured: false,
    featuredOrder: null,
    publishedAt: "2025-02-10",
    updatedAt: "2025-02-10",
    isSample: true,
    briefSummary:
      "Colourful shock-absorbing EPDM flooring paired with durable outdoor play stations for safe daily park footfall.",
    brief: [
      {
        title: "Fall-safe flooring",
        line: "Seamless cushioned EPDM rubber under swings, slides and climbers.",
      },
      {
        title: "Weather-ready stations",
        line: "Powder-coated steel frames built for sun, rain and open access.",
      },
      {
        title: "Zoned for age groups",
        line: "Clear play corners so toddlers and older kids share the park safely.",
      },
    ],
    steps: [
      {
        timeLabel: "Week 1",
        title: "Layout & footings",
        line: "Safety fall zones measured and concrete anchor pads cast.",
        photo: "/images/photos/bare-plot.webp",
        photoAlt: "Empty, uneven plot of land",
      },
      {
        timeLabel: "Week 2",
        title: "Equipment install",
        line: "Multi-play tower, slides and swings bolted and aligned.",
        photo: "/images/photos/playground-tower.webp",
        photoAlt: "Blue and yellow playground tower with slides",
      },
      {
        timeLabel: "Week 3",
        title: "EPDM & handover",
        line: "Coloured rubber safety floor laid and safety check signed off.",
        photo: "/images/photos/playground-yellow.webp",
        photoAlt: "Climbing frame and slide on yellow safety flooring",
      },
    ],
    photos: [
      {
        url: "/images/photos/playground-park-india.webp",
        alt: "Playground slide tower in a public park",
      },
      {
        url: "/images/photos/rubber-tiles.webp",
        alt: "Outdoor fitness equipment on red rubber safety tiles",
      },
      {
        url: "/images/photos/swings-park.webp",
        alt: "Swings and slides in a children's park",
      },
      {
        url: "/images/photos/bare-plot.webp",
        alt: "Empty, uneven plot of land",
      },
    ],
  },
  {
    slug: "sample-school-multi-sport-court",
    no: "06",
    name: "School multi-sport court",
    tagline: "Lines for basketball, volleyball and badminton on one court.",
    city: "Bengaluru",
    state: "Karnataka",
    handedOver: "Oct 2024",
    surface: "PU / acrylic",
    sizeText: "6,500 sq ft",
    durationText: "Four weeks",
    sports: [
      { slug: "basketball", name: "Basketball" },
      { slug: "badminton", name: "Badminton" },
    ],
    industry: {
      slug: "schools-and-colleges",
      name: "Schools and colleges",
      short: "Schools",
      color: "#0033B8",
    },
    cover: "/images/photos/futsal-blue-hall.webp",
    coverAlt: "Indoor sports hall with blue synthetic flooring",
    isFeatured: true,
    featuredOrder: 5,
    publishedAt: "2024-10-18",
    updatedAt: "2024-10-18",
    isSample: true,
    briefSummary:
      "One compact campus court fitted with multi-sport game markings, shock-absorbing PU coats and perimeter fencing.",
    brief: [
      {
        title: "Three sports, one deck",
        line: "Colour-coded lines let PE classes switch sports in minutes.",
      },
      {
        title: "Safe perimeter fence",
        line: "Chain-link enclosure keeps balls safely inside the school yard.",
      },
      {
        title: "Bright campus look",
        line: "UV-stable colours stay crisp through sunny terms and monsoons.",
      },
    ],
    steps: [
      {
        timeLabel: "Week 1",
        title: "Courtyard prep",
        line: "Levels verified and existing concrete cleaned and primed.",
        photo: "/images/photos/bare-court.webp",
        photoAlt: "Bare concrete slab on open ground",
      },
      {
        timeLabel: "Week 2",
        title: "Cushion coats",
        line: "Levelling screeds and elastic cushion layers applied evenly.",
        photo: "/images/photos/bare-plot.webp",
        photoAlt: "Empty, uneven plot of land",
      },
      {
        timeLabel: "Week 3",
        title: "Colour & lines",
        line: "Purple, yellow and blue play zones with sharp sport lines.",
        photo: "/images/photos/basketball-colour.webp",
        photoAlt: "Aerial view of a basketball court in blue, red and yellow",
      },
      {
        timeLabel: "Week 4",
        title: "Fencing & handover",
        line: "Perimeter fence, goals and posts installed for school opening.",
        photo: "/images/photos/basketball-rain.webp",
        photoAlt: "Green outdoor basketball court beside a red building",
      },
    ],
    photos: [
      {
        url: "/images/photos/futsal-blue-hall.webp",
        alt: "Indoor sports hall with blue synthetic flooring",
      },
      {
        url: "/images/photos/bare-court.webp",
        alt: "Bare concrete slab on open ground",
      },
      {
        url: "/images/photos/basketball-colour.webp",
        alt: "Aerial view of a basketball court in blue, red and yellow",
      },
      {
        url: "/images/photos/basketball-rain.webp",
        alt: "Green outdoor basketball court beside a red building",
      },
    ],
  },
  {
    slug: "sample-society-outdoor-gym",
    no: "07",
    name: "Society outdoor gym",
    tagline: "Ten weather-proof stations next to the clubhouse.",
    city: "Noida",
    state: "Uttar Pradesh",
    handedOver: "Apr 2025",
    surface: "Rubber tiles",
    sizeText: "10 stations",
    durationText: "Two weeks",
    sports: [{ slug: "fitness", name: "Fitness" }],
    industry: {
      slug: "builders-and-societies",
      name: "Builders and societies",
      short: "Societies",
      color: "#00A9E0",
    },
    cover: "/images/photos/rubber-tiles-gym.webp",
    coverAlt: "Outdoor gym station on red rubber safety tiles",
    isFeatured: false,
    featuredOrder: null,
    publishedAt: "2025-04-04",
    updatedAt: "2025-04-04",
    isSample: true,
    briefSummary:
      "Open-air fitness zone with weather-resistant stations mounted on cushioned rubber flooring beside the clubhouse walk.",
    brief: [
      {
        title: "All-age workouts",
        line: "Balanced cardio and stretching stations for morning walkers.",
      },
      {
        title: "Anti-slip base",
        line: "Cushioned interlocking rubber flooring drains fast after rain.",
      },
      {
        title: "Quick, tidy install",
        line: "Pre-fabricated anchors keep society pathways open during work.",
      },
    ],
    steps: [
      {
        timeLabel: "Week 1",
        title: "Pad & flooring",
        line: "Level concrete border cast and cushioned rubber base laid.",
        photo: "/images/photos/bare-plot.webp",
        photoAlt: "Empty, uneven plot of land",
      },
      {
        timeLabel: "Week 2",
        title: "Stations & sign-off",
        line: "Ten outdoor gym stations bolted, tested and handed over.",
        photo: "/images/photos/rubber-tiles.webp",
        photoAlt: "Outdoor fitness equipment on red rubber safety tiles",
      },
    ],
    photos: [
      {
        url: "/images/photos/rubber-tiles-gym.webp",
        alt: "Outdoor gym station on red rubber safety tiles",
      },
      {
        url: "/images/photos/bench-timber.webp",
        alt: "Timber bench in a park",
      },
      {
        url: "/images/photos/bare-plot.webp",
        alt: "Empty, uneven plot of land",
      },
      {
        url: "/images/photos/rubber-tiles.webp",
        alt: "Outdoor fitness equipment on red rubber safety tiles",
      },
    ],
  },
  {
    slug: "sample-cricket-academy-nets",
    no: "08",
    name: "Cricket academy nets",
    tagline: "Four practice lanes with bowling run-ups.",
    city: "Ahmedabad",
    state: "Gujarat",
    handedOver: "Dec 2024",
    surface: "Cricket turf",
    sizeText: "4 lanes",
    durationText: "Three weeks",
    sports: [{ slug: "cricket", name: "Cricket" }],
    industry: {
      slug: "sports-academies",
      name: "Sports academies",
      short: "Academies",
      color: "#1B9800",
    },
    cover: "/images/photos/cricket-nets-green.webp",
    coverAlt: "Cricket practice nets over bright green turf lanes",
    isFeatured: false,
    featuredOrder: null,
    publishedAt: "2024-12-08",
    updatedAt: "2024-12-08",
    isSample: true,
    briefSummary:
      "Four covered practice turf bays with heavy-duty netting, even bowling run-ups and crisp crease markings.",
    brief: [
      {
        title: "True practice pace",
        line: "Consistent bounce suited for leather-ball and machine sessions.",
      },
      {
        title: "Full safety netting",
        line: "Overhead and divider nets keep adjacent bays safe during drills.",
      },
      {
        title: "Durable run-ups",
        line: "High-density turf resists heavy stud wear in the bowling crease.",
      },
    ],
    steps: [
      {
        timeLabel: "Week 1",
        title: "Base & steel frame",
        line: "Pitch lanes levelled and perimeter cage poles anchored.",
        photo: "/images/photos/bare-field.webp",
        photoAlt: "Dry, open field before any sports surface",
      },
      {
        timeLabel: "Week 2",
        title: "Turf & crease lines",
        line: "Practice pitches bonded and run-up turf stretched cleanly.",
        photo: "/images/photos/cricket-nets-lanes.webp",
        photoAlt: "Cricket practice net lane with artificial turf",
      },
      {
        timeLabel: "Week 3",
        title: "Nets & handover",
        line: "Heavy-duty netting rigged and lighting checked for evening nets.",
        photo: "/images/photos/cricket-nets-turf.webp",
        photoAlt: "Cricket net cage on a green turf strip",
      },
    ],
    photos: [
      {
        url: "/images/photos/cricket-nets-green.webp",
        alt: "Cricket practice nets over bright green turf lanes",
      },
      {
        url: "/images/photos/bare-field.webp",
        alt: "Dry, open field before any sports surface",
      },
      {
        url: "/images/photos/cricket-nets-row.webp",
        alt: "Row of cricket practice nets with yellow stumps",
      },
      {
        url: "/images/photos/bowling-machine.webp",
        alt: "Cricket bowling machine in a practice net",
      },
    ],
  },
];

const SEED_REDIRECTS: Record<string, string> = {};

function toCard(p: SeedProjectRecord): ProjectCardItem {
  return {
    slug: p.slug,
    no: p.no,
    name: p.name,
    tagline: p.tagline,
    city: p.city,
    state: p.state,
    handedOver: p.handedOver,
    surface: p.surface,
    sizeText: p.sizeText ?? null,
    sports: p.sports,
    industry: p.industry,
    cover: p.cover,
    coverAlt: p.coverAlt,
    before: p.before ?? null,
    beforeAlt: p.beforeAlt ?? null,
    isFeatured: p.isFeatured,
    featuredOrder: p.featuredOrder ?? null,
    publishedAt: p.publishedAt,
    updatedAt: p.updatedAt,
    isSample: p.isSample,
  };
}

function toNeighbour(p: SeedProjectRecord): ProjectNeighbour {
  return {
    slug: p.slug,
    name: p.name,
    city: p.city,
    handedOver: p.handedOver,
    industry: p.industry,
    cover: p.cover,
    coverAlt: p.coverAlt,
  };
}

function getSortedNewest(): readonly SeedProjectRecord[] {
  return [...SEED_PROJECTS].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt),
  );
}

function getFeaturedRecords(): readonly SeedProjectRecord[] {
  const featured = SEED_PROJECTS.filter((p) => p.isFeatured).sort(
    (a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99),
  );
  if (featured.length > 0) return featured.slice(0, 5);
  return getSortedNewest().slice(0, 3);
}

export async function getProjectsNav(): Promise<ProjectNavPayload> {
  "use cache";
  cacheTag("projects");
  cacheLife("hours");

  if (API_BASE) {
    try {
      const res = await fetch(`${API_BASE}/api/projects/nav`);
      if (res.ok) {
        return (await res.json()) as ProjectNavPayload;
      }
    } catch {
      // Fall back to seed data while backend is offline.
    }
  }

  const featured = SEED_PROJECTS.filter((p) => p.isFeatured).sort(
    (a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99),
  );
  const rest = getSortedNewest().filter((p) => !p.isFeatured);
  const combined = [...featured, ...rest].slice(0, 6);

  const indMap = new Map<
    string,
    { slug: string; short: string; color: IndustryColor }
  >();
  for (const p of SEED_PROJECTS) {
    if (!indMap.has(p.industry.slug)) {
      indMap.set(p.industry.slug, {
        slug: p.industry.slug,
        short: p.industry.short,
        color: p.industry.color,
      });
    }
  }

  return {
    items: combined.map((p) => ({
      slug: p.slug,
      name: p.name,
      city: p.city,
      industry: p.industry,
      cover: p.cover,
      coverAlt: p.coverAlt,
    })),
    industries: [...indMap.values()],
  };
}

export async function getProjectsHub(): Promise<ProjectHubPayload> {
  "use cache";
  cacheTag("projects");
  cacheLife("hours");

  if (API_BASE) {
    try {
      const res = await fetch(`${API_BASE}/api/projects/hub`);
      if (res.ok) {
        return (await res.json()) as ProjectHubPayload;
      }
    } catch {
      // Fall back to seed data while backend is offline.
    }
  }

  const citiesSet = new Set(SEED_PROJECTS.map((p) => p.city));
  const surfacesSet = new Set(SEED_PROJECTS.map((p) => p.surface));
  const sportsMap = new Map<string, string>();
  const industriesMap = new Map<string, string>();
  const sportTileMap = new Map<string, ProjectSportTile>();

  const newest = getSortedNewest();
  for (const p of newest) {
    industriesMap.set(p.industry.slug, p.industry.short);
    for (const s of p.sports) {
      sportsMap.set(s.slug, s.name);
      if (!sportTileMap.has(s.slug)) {
        sportTileMap.set(s.slug, {
          slug: s.slug,
          name: s.name,
          image: p.cover,
          imageAlt: p.coverAlt,
        });
      }
    }
  }

  const sortedCities = [...citiesSet].sort((a, b) => a.localeCompare(b));
  const cities: ProjectCityChip[] = sortedCities.map((name) => ({
    slug: name.toLowerCase(),
    name,
  }));

  const pinnedSpotlight = SEED_PROJECTS.find(
    (p) => p.isSpotlight && Boolean(p.before),
  );
  const fallbackSpotlight = getFeaturedRecords().find((p) => Boolean(p.before));
  const spotlightRec = pinnedSpotlight ?? fallbackSpotlight ?? null;

  return {
    featured: getFeaturedRecords().map(toCard),
    stats: {
      projects: SEED_PROJECTS.length,
      cities: citiesSet.size,
      sports: sportsMap.size,
      surfaces: surfacesSet.size,
    },
    cities,
    spotlight: spotlightRec
      ? {
          ...toCard(spotlightRec),
          briefSummary: spotlightRec.briefSummary ?? null,
          durationText: spotlightRec.durationText ?? null,
        }
      : null,
    sportTiles: [...sportTileMap.values()],
    filters: {
      industries: [...industriesMap.entries()].map(([slug, short]) => ({
        slug,
        short,
      })),
      sports: [...sportsMap.entries()].map(([slug, name]) => ({ slug, name })),
      cities: sortedCities,
    },
  };
}

export async function getProjectsList(filters: {
  industry?: string;
  sport?: string;
  city?: string;
  q?: string;
  page?: number;
  per?: number;
}): Promise<ProjectListPayload> {
  "use cache";
  cacheTag("projects");
  cacheLife("hours");

  const page = Math.max(1, filters.page ?? 1);
  const per = Math.max(1, filters.per ?? 9);

  if (API_BASE) {
    try {
      const qs = new URLSearchParams();
      if (filters.industry) qs.set("industry", filters.industry);
      if (filters.sport) qs.set("sport", filters.sport);
      if (filters.city) qs.set("city", filters.city);
      if (filters.q) qs.set("q", filters.q);
      qs.set("page", String(page));
      qs.set("per", String(per));
      const res = await fetch(`${API_BASE}/api/projects?${qs.toString()}`);
      if (res.ok) {
        return (await res.json()) as ProjectListPayload;
      }
    } catch {
      // Fall back to seed data while backend is offline.
    }
  }

  const query = (filters.q ?? "").trim().toLowerCase();
  const city = (filters.city ?? "").trim().toLowerCase();

  const filtered = getSortedNewest().filter((p) => {
    if (filters.industry && p.industry.slug !== filters.industry) return false;
    if (filters.sport && !p.sports.some((s) => s.slug === filters.sport)) {
      return false;
    }
    if (city && p.city.toLowerCase() !== city) return false;
    if (query) {
      const haystack = `${p.name} ${p.city} ${p.surface} ${p.tagline}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  // Load more shows items 1..page*per so URL ?page=2 preserves prior cards cleanly.
  return {
    items: filtered.slice(0, page * per).map(toCard),
    total: filtered.length,
    page,
    per,
  };
}

export async function getProjectDetail(
  slug: string,
): Promise<
  | { kind: "ok"; data: ProjectDetailPayload }
  | { kind: "redirect"; to: string }
  | { kind: "not_found" }
> {
  "use cache";
  cacheTag("projects", `project:${slug}`);
  cacheLife("hours");

  if (API_BASE) {
    try {
      const res = await fetch(
        `${API_BASE}/api/projects/${encodeURIComponent(slug)}`,
      );
      if (res.status === 404) return { kind: "not_found" };
      if (res.ok) {
        const json = (await res.json()) as
          | { redirect?: string }
          | ProjectDetailPayload;
        if ("redirect" in json && typeof json.redirect === "string") {
          return { kind: "redirect", to: json.redirect };
        }
        return { kind: "ok", data: json as ProjectDetailPayload };
      }
    } catch {
      // Fall back to seed data while backend is offline.
    }
  }

  if (slug in SEED_REDIRECTS) {
    return { kind: "redirect", to: SEED_REDIRECTS[slug] };
  }

  const ordered = getSortedNewest();
  const idx = ordered.findIndex((p) => p.slug === slug);
  if (idx < 0) return { kind: "not_found" };

  const current = ordered[idx];
  const total = ordered.length;
  const prev = total > 1 ? toNeighbour(ordered[(idx - 1 + total) % total]) : null;
  const next = total > 1 ? toNeighbour(ordered[(idx + 1) % total]) : null;

  const sameIndustry = ordered.filter(
    (p) =>
      p.slug !== current.slug &&
      p.slug !== next?.slug &&
      p.industry.slug === current.industry.slug,
  );
  const others = ordered.filter(
    (p) =>
      p.slug !== current.slug &&
      p.slug !== next?.slug &&
      p.industry.slug !== current.industry.slug,
  );
  const similar = [...sameIndustry, ...others].slice(0, 4).map(toNeighbour);

  return {
    kind: "ok",
    data: {
      project: {
        ...toCard(current),
        durationText: current.durationText ?? null,
        briefSummary: current.briefSummary ?? null,
        seoTitle: `${current.name}, ${current.city}`,
        seoDescription: current.briefSummary ?? current.tagline,
      },
      brief: current.brief,
      steps: current.steps,
      photos: current.photos,
      photoCount: current.photos.length,
      prev,
      next,
      similar,
      index: idx + 1,
      total,
    },
  };
}

export async function getAllProjectSlugs(): Promise<
  { slug: string; industrySlug: string; updatedAt?: string }[]
> {
  "use cache";
  cacheTag("projects");
  cacheLife("hours");

  const list = await getProjectsList({ page: 1, per: 200 });
  return list.items.map((p) => ({
    slug: p.slug,
    industrySlug: p.industry.slug,
    updatedAt: p.updatedAt,
  }));
}
