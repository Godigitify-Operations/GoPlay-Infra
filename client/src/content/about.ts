import { company } from "@/content/company";

export type AboutHeroPhoto = {
  id: string;
  src: string;
  alt: string;
  caption: string;
  /** Desktop cord extension (px, added on top of 50px base cord). */
  desktopCord: number;
  /** Mobile cord extension (px, added on top of 50px base cord) for first 5 cards. */
  mobileCord?: number;
  /** Gentle sway angle in degrees (≤ 2.8°). */
  swayDeg: number;
  /** Sway duration in seconds (4.4–6.0s). */
  swayDur: number;
  /** Sway start delay in seconds. */
  swayDelay: number;
  /** Pointer wind multiplier (0.6–1.1). */
  windFactor: number;
  /** Show on mobile (5-card row). */
  mobileVisible: boolean;
  /** Load eagerly (only the 4 middle cards). */
  eager: boolean;
  /** Real project record (null until GoPlay supplies confirmed project details). */
  project: null | {
    slug: string;
    name: string;
    city: string;
    year: string;
  };
};

export type StoryChapter = {
  year: string;
  label: string;
  title: string;
  text: string;
  photo: string;
  photoAlt: string;
};

export { company };

export const aboutHero = {
  eyebrow: "About GoPlay Infra",
  title: ["We build the places", "where India plays."] as const,
  titleHighlight: "plays.",
  sub: "Sports grounds, courts, tracks and play spaces. Designed, supplied, built and cared for by one team, anywhere in India.",
  primary: { label: "Book a free site visit", href: "/quote" },
  secondary: { label: "See our projects", href: "/projects" },
  scrollCue: "Our story",
  scrollTargetId: "our-story",
} as const;

// TODO(content): replace representative photos with 8 confirmed GoPlay project photos
// and populate `project` with real { slug, name, city, year } records (with client permission).
export const heroPhotos: readonly AboutHeroPhoto[] = [
  {
    id: "football",
    src: "/images/photos/football-corner.webp",
    alt: "Corner of a green artificial turf football pitch with a goal",
    caption: "Football turf",
    desktopCord: 150,
    mobileCord: 70,
    swayDeg: 2.3,
    swayDur: 5.4,
    swayDelay: -0.4,
    windFactor: 1.05,
    mobileVisible: true,
    eager: false,
    project: null,
  },
  {
    id: "floodlit-court",
    src: "/images/photos/tennis-night.webp",
    alt: "Tennis players on a floodlit court at night",
    caption: "Floodlit court",
    desktopCord: 70,
    swayDeg: 1.9,
    swayDur: 4.8,
    swayDelay: -1.6,
    windFactor: 0.85,
    mobileVisible: false,
    eager: false,
    project: null,
  },
  {
    id: "basketball",
    src: "/images/photos/basketball-rain.webp",
    alt: "Green outdoor basketball court beside a red building",
    caption: "Basketball court",
    desktopCord: 110,
    mobileCord: 22,
    swayDeg: 2.6,
    swayDur: 5.8,
    swayDelay: -0.9,
    windFactor: 0.95,
    mobileVisible: true,
    eager: true,
    project: null,
  },
  {
    id: "playground",
    src: "/images/photos/playground-tower.webp",
    alt: "Blue and yellow playground tower with slides",
    caption: "Playground",
    desktopCord: 26,
    mobileCord: 52,
    swayDeg: 1.7,
    swayDur: 4.5,
    swayDelay: -2.1,
    windFactor: 0.65,
    mobileVisible: true,
    eager: true,
    project: null,
  },
  {
    id: "tennis",
    src: "/images/photos/tennis-stadium.webp",
    alt: "Tennis match on a blue and green stadium court",
    caption: "Tennis court",
    desktopCord: 34,
    mobileCord: 16,
    swayDeg: 1.8,
    swayDur: 5.1,
    swayDelay: -1.1,
    windFactor: 0.7,
    mobileVisible: true,
    eager: true,
    project: null,
  },
  {
    id: "athletics",
    src: "/images/photos/track-lanes.webp",
    alt: "Numbered lanes on a red synthetic running track",
    caption: "Athletics track",
    desktopCord: 96,
    mobileCord: 60,
    swayDeg: 2.2,
    swayDur: 5.6,
    swayDelay: -2.7,
    windFactor: 0.9,
    mobileVisible: true,
    eager: true,
    project: null,
  },
  {
    id: "badminton",
    src: "/images/photos/badminton-hall.webp",
    alt: "Indoor badminton courts with teal synthetic flooring",
    caption: "Badminton court",
    desktopCord: 58,
    swayDeg: 2.0,
    swayDur: 4.7,
    swayDelay: -0.6,
    windFactor: 0.8,
    mobileVisible: false,
    eager: false,
    project: null,
  },
  {
    id: "school-play",
    src: "/images/photos/playground-yellow.webp",
    alt: "Climbing frame and slide on yellow safety flooring",
    caption: "School play area",
    desktopCord: 140,
    swayDeg: 2.5,
    swayDur: 6.0,
    swayDelay: -1.9,
    windFactor: 1.1,
    mobileVisible: false,
    eager: false,
    project: null,
  },
];

// TODO(content): replace sample story intro, years, milestones and photos with confirmed GoPlay records.
// Set `isSample: false` once confirmed to hide the dashed badge.
export const storyMeta = {
  number: "02",
  eyebrow: "Our story",
  headingLine1: "From the first ground",
  headingLine2: "to today.",
  sampleBadge: "Sample story · GoPlay to confirm",
  isSample: true,
  showYears: Boolean(company.foundedYear),
} as const;

export const storyIntro =
  "Every school, society and city deserves a safe, well-built place to play. That simple idea is how GoPlay started, and it still decides how we build today.";

export const storyChapters: readonly StoryChapter[] = [
  {
    year: company.foundedYear ?? "2015",
    label: company.foundedYear ?? "Chapter 1",
    title: "The first ground",
    text: "A school asked for a safe football pitch. We planned it, laid it and handed it over, end to end.",
    photo: "/images/photos/football-stand.webp",
    photoAlt: "Artificial turf football pitch beside a covered stand",
  },
  {
    year: "2017",
    label: "2017",
    title: "Courts join in",
    text: "Basketball and tennis courts with cushioned PU and acrylic surfaces joined our line-up.",
    photo: "/images/photos/basketball-campus.webp",
    photoAlt: "Blue outdoor basketball court on a campus",
  },
  {
    year: "2019",
    label: "2019",
    title: "Our own install crews",
    text: "Trained crews and our own tools, so every site gets the same clean finish.",
    photo: "/images/photos/turf-rolls.webp",
    photoAlt: "Rolls of artificial turf",
  },
  {
    year: "2021",
    label: "2021",
    title: "Play for the youngest",
    text: "Playgrounds, soft play and outdoor gyms for schools, parks and residential societies.",
    photo: "/images/photos/playground-park-india.webp",
    photoAlt: "Playground slide tower in a public park",
  },
  {
    year: "2023",
    label: "2023",
    title: "Beyond one state",
    text: "Projects across more states, local crews on site and one design team behind them.",
    photo: "/images/photos/track-grandstand.webp",
    photoAlt: "Red running track in front of a grandstand",
  },
  {
    year: "2026",
    label: "Today",
    title: "Design to care, one roof",
    text: "Survey, design, supply, build and care. One team and one number to call.",
    photo: "/images/photos/tennis-towers.webp",
    photoAlt: "Fenced tennis courts beside residential towers",
  },
];

export type WorkStageKey = "design" | "supply" | "build" | "care";

export type WorkStage = {
  key: WorkStageKey;
  name: string;
  sub: string;
  color: string;
  title: string;
  text: string;
  points: readonly string[];
  who: string;
  sceneLabel: string;
};

export const howWeWorkMeta = {
  number: "03",
  eyebrow: "How we work",
  line1: "Design to care,",
  line2Prefix: "under one ",
  line2Roof: "roof",
  sub: "One team takes your ground from the first site visit to years of play. No hand-offs between contractors, one number to call.",
  photoCaption: "Representative view of one ground. The before side is an edited photo.",
  // TODO(content): replace with a real GoPlay project photographed from one fixed spot
  // (bare site, during laying, finished).
  photos: {
    before: "/images/photos/football-wide-before.webp",
    after: "/images/photos/football-wide.webp",
  },
} as const;

// TODO(content): GoPlay to confirm which stages are in-house vs partner-delivered (`who`),
// and confirm the Care stage wording (guide, visits, repairs) before launch.
export const workStages: readonly WorkStage[] = [
  {
    key: "design",
    name: "Design",
    sub: "Survey and drawings",
    color: "#0033B8",
    title: "We measure and draw it first.",
    text: "A site visit, a levels and soil check, then a drawing with sizes, slopes and drainage. You see your ground before we build it.",
    points: [
      "Free site visit",
      "Levels, soil and drainage check",
      "Drawing with sizes and markings",
      "Clear, itemised quote",
    ],
    who: "GoPlay design team",
    sceneLabel: "Design: survey outline drawn on the bare ground with site drawing card",
  },
  {
    key: "supply",
    name: "Supply",
    sub: "Materials and fittings",
    color: "#E8742A",
    title: "The right materials, on site on time.",
    text: "We choose the surface system for your sport, budget and weather, and bring everything to site together.",
    points: [
      "Surface chosen for your sport",
      "Base, shock pad, turf or coating",
      "Posts, nets and fittings",
      "Delivered with the crew",
    ],
    who: "GoPlay with trusted manufacturers",
    sceneLabel: "Supply: material sample cards shown over the prepared site",
  },
  {
    key: "build",
    name: "Build",
    sub: "Our own crew on site",
    color: "#1B9800",
    title: "Laid layer by layer.",
    text: "Our crew prepares and compacts the base, lays the surface, joins the seams, brushes in the infill and marks the lines.",
    points: [
      "Base dug, levelled and compacted",
      "Shock pad and surface laid",
      "Seams joined, infill brushed in",
      "Lines marked, final walk-through",
    ],
    who: "GoPlay install crew",
    sceneLabel: "Build: turf being rolled across the site with progress checklist",
  },
  {
    key: "care",
    name: "Care",
    sub: "After handover",
    color: "#00A9E0",
    title: "Looked after, after handover.",
    text: "You get a care guide at handover and one number to call. Planned care visits keep the surface playing well.",
    points: [
      "Handover with a care guide",
      "Brushing and infill top-up",
      "Line and seam checks",
      "Repairs when needed",
    ],
    who: "GoPlay care team",
    sceneLabel: "Care: finished football turf with care visit checklist",
  },
];

export type PlayItem = {
  shortcut: string;
  ours: string;
  /** Subtle crooked tilt in degrees for the left magnetic strip (looks hand-stuck). */
  tilt: number;
};

export const playbookMeta = {
  number: "05",
  eyebrow: "Our playbook",
  line1: "Some build it fast.",
  line2Prefix: "We build it ",
  line2Highlight: "right.",
  sideText:
    "Six plays we run on every project. They take longer up front and save you trouble for years.",
  leftHeader: "The usual shortcut",
  leftHeaderShort: "Usual shortcut",
  rightHeader: "The GoPlay way",
  rightHeaderShort: "GoPlay way",
  footnote:
    "The left column lists common shortcuts in the market, not any one company.",
  primary: { label: "Book a free site visit", href: "/quote" },
  secondary: { label: "See finished grounds", href: "/projects" },
} as const;

// TODO(content): GoPlay must confirm every "ours" promise before launch
// (free site visit, itemised quote, own install crew vs partners, care guide & phone line).
export const plays: readonly PlayItem[] = [
  {
    shortcut: "Quote on the phone, no site visit",
    ours: "Free site visit before any quote",
    tilt: -1.3,
  },
  {
    shortcut: "One lump-sum number",
    ours: "Itemised quote: base, surface, lines, fittings",
    tilt: 1.0,
  },
  {
    shortcut: "Surface laid on the old ground",
    ours: "Base levelled, compacted and drained first",
    tilt: -0.9,
  },
  {
    shortcut: "Work passed on to sub-contractors",
    ours: "Our own install crew on site",
    tilt: 1.2,
  },
  {
    shortcut: "One system for every sport",
    ours: "Surface chosen for your sport and budget",
    tilt: -1.1,
  },
  {
    shortcut: "Hard to reach after payment",
    ours: "Care guide and one number to call",
    tilt: 0.8,
  },
];

export type SquadLeader = {
  name: string;
  role: string;
  kit: string;
  number: number;
  photo: string | null;
  linkedin: string | null;
  bio: string;
};

export type SquadCrew = {
  name: string;
  count: number | null;
  line: string;
  photo: string;
};

export type TeamStat = {
  value: string | null;
  label: string;
  highlight?: boolean;
};

export const squadMeta = {
  number: "06",
  eyebrow: "The squad",
  line1Prefix: "The ",
  line1Highlight: "people",
  line2: "on your ground.",
  sub: "Planners, engineers and the crews who build it. The same team from the first site visit to handover.",
  crewEyebrow: "The crew behind them",
  crewTitle: "Four teams, one handover.",
  crewCaption: "Photos show the kind of work each team does.",
  ownCrewNote: "Our own crew on site, not passed on.",
  ownCrewUnconfirmed: true, // TODO(content): confirm own crews with GoPlay; remove line if partner-run.
  joinLabel: "Join the squad",
  joinHref: "/contact?type=careers",
  ctaLabel: "Meet us on your site",
  ctaHref: "/quote",
} as const;

// TODO(content): replace names, roles, photos, bios and LinkedIn URLs with confirmed GoPlay leaders.
export const leaders: readonly SquadLeader[] = [
  {
    name: "[Founder name]",
    role: "Founder & Director",
    kit: "FOUNDER",
    number: 10,
    photo: null,
    linkedin: null,
    bio: "[__] years in sports infrastructure. Started GoPlay to build grounds that last.",
  },
  {
    name: "[Name]",
    role: "Head of Design & Survey",
    kit: "DESIGN",
    number: 7,
    photo: null,
    linkedin: null,
    bio: "Leads every site visit, level survey and drawing before a quote goes out.",
  },
  {
    name: "[Name]",
    role: "Head of Projects",
    kit: "PROJECTS",
    number: 4,
    photo: null,
    linkedin: null,
    bio: "Runs each build from base work to handover, with the install crews.",
  },
  {
    name: "[Name]",
    role: "Head of Care & Support",
    kit: "CARE",
    number: 8,
    photo: null,
    linkedin: null,
    bio: "Owns care visits, repairs and the one number clients call.",
  },
];

// TODO(content): add real head counts and replace representative photos with GoPlay's crews at work.
export const crews: readonly SquadCrew[] = [
  {
    name: "Design & survey",
    count: null,
    line: "Site visits, levels and drawings",
    photo: "/images/photos/bare-plot.webp",
  },
  {
    name: "Supply",
    count: null,
    line: "Materials, stock and delivery",
    photo: "/images/photos/turf-rolls.webp",
  },
  {
    name: "Install crews",
    count: null,
    line: "Base, surface, lines and fittings",
    photo: "/images/photos/football-cage.webp",
  },
  {
    name: "Care & support",
    count: null,
    line: "Visits, repairs, one number to call",
    photo: "/images/photos/tennis-net.webp",
  },
];

// TODO(content): confirm real head counts. Null stats show as "XX" in dev only and hide in production.
export const teamStats: readonly TeamStat[] = [
  { value: null, label: "people in the team" },
  { value: null, label: "own install crews" },
  { value: "1", label: "number to call", highlight: true },
];

export type CredentialIconKey = "shield" | "doc" | "award" | "folder";

export type CredentialItem = {
  id: string;
  icon: CredentialIconKey;
  kind: string;
  name: string;
  line: string;
  /** Shown as amber chip in dev preview while pdf is null. */
  placeholderStatus: string;
  /** Confirmed PDF path under /public/docs/*.pdf (null hides row in production). */
  pdf: string | null;
  /** Optional A4 page-1 thumbnail under /public/docs/thumbs/*.webp. */
  thumb: string | null;
  validUntil: string | null;
  issuer: string | null;
  docTitle: string;
  fields: readonly [string, string][];
  showOnlyIfReal?: boolean;
};

export type PaperPromise = {
  icon: "doc" | "shield" | "folder";
  title: string;
  line: string;
};

export const credentialsMeta = {
  number: "07",
  eyebrow: "Credentials",
  line1: "Checked, tested,",
  line2: "on paper.",
  stampTop: "ON",
  stampBottom: "RECORD",
  sub: "Every claim we make has a document behind it. Pick one to see it, then open the PDF to read it in full.",
  placeholderNote: "Documents shown are placeholders until GoPlay shares the real ones.",
  promisesEyebrow: "On paper with every ground",
} as const;

// TODO(content): GoPlay to supply each real PDF, issuer, number and expiry date.
// Rows with `pdf: null` are automatically hidden in production builds.
export const credentials: readonly CredentialItem[] = [
  {
    id: "iso-9001",
    icon: "shield",
    kind: "Quality management",
    name: "ISO 9001:2015",
    line: "How we plan, check and record every project.",
    placeholderStatus: "To be added",
    pdf: null,
    thumb: null,
    validUntil: null,
    issuer: null,
    docTitle: "Certificate of Registration",
    fields: [
      ["Organisation", "GoPlay Infra"],
      ["Standard", "ISO 9001:2015"],
      ["Scope", "[Scope as on certificate]"],
      ["Certificate no.", "[ ---- ]"],
      ["Valid until", "[Date]"],
    ],
  },
  {
    id: "surface-tests",
    icon: "doc",
    kind: "Lab tested",
    name: "Surface test reports",
    line: "Slip, ball bounce, shock and UV tests for the surfaces we lay.",
    placeholderStatus: "To be added",
    pdf: null,
    thumb: null,
    validUntil: null,
    issuer: null,
    docTitle: "Laboratory Test Report",
    fields: [
      ["Organisation", "GoPlay Infra"],
      ["Tests covered", "Slip, bounce, shock, UV"],
      ["Lab name", "[Accredited lab name]"],
      ["Report no.", "[ ---- ]"],
      ["Valid until", "[Date]"],
    ],
  },
  {
    id: "federation",
    icon: "award",
    kind: "Sports body",
    name: "Federation approval",
    line: "Only shown if a federation has classified our surface.",
    placeholderStatus: "If held",
    pdf: null,
    thumb: null,
    validUntil: null,
    issuer: null,
    docTitle: "Surface Classification",
    fields: [
      ["Organisation", "GoPlay Infra"],
      ["Body", "[Federation name]"],
      ["Category", "[Classification]"],
      ["Reference no.", "[ ---- ]"],
      ["Valid until", "[Date]"],
    ],
    showOnlyIfReal: true,
  },
  {
    id: "warranty",
    icon: "shield",
    kind: "Our promise",
    name: "Written warranty",
    line: "Terms you can read in writing before you sign.",
    placeholderStatus: "Terms to add",
    pdf: null,
    thumb: null,
    validUntil: null,
    issuer: null,
    docTitle: "Warranty Certificate",
    fields: [
      ["Organisation", "GoPlay Infra"],
      ["Coverage", "[Confirmed scope]"],
      ["Term", "[Duration]"],
      ["Document ref.", "[ ---- ]"],
      ["Issued at", "Project handover"],
    ],
  },
  {
    id: "registration",
    icon: "folder",
    kind: "Registered business",
    name: "GST · Udyam (MSME)",
    line: "A registered Indian company you can look up.",
    placeholderStatus: "GSTIN to add",
    pdf: null,
    thumb: null,
    validUntil: null,
    issuer: null,
    docTitle: "Registration Certificate",
    fields: [
      ["Legal name", "[GoPlay Infra legal name]"],
      ["GSTIN", "[To be added]"],
      ["Udyam no.", "[To be added]"],
      ["Entity type", "[To be added]"],
      ["State", "[Registered state]"],
    ],
  },
];

// TODO(content): GoPlay to confirm each promise is handed over on every project.
export const paperPromises: readonly PaperPromise[] = [
  {
    icon: "doc",
    title: "Itemised quote",
    line: "Base, surface, lines and fittings on separate lines.",
  },
  {
    icon: "shield",
    title: "Warranty card",
    line: "Your warranty in writing, handed over with the ground.",
  },
  {
    icon: "folder",
    title: "Handover file",
    line: "Drawings, materials used and a care guide.",
  },
];

export type SectorItem = {
  slug: string;
  word: string; // max 9 chars
  name: string; // max 18 chars
  build: string; // max 17 chars
  grounds: number | null; // 2-digit count; null -> "XX" in dev, "--" in prod
  photo: string;
  line: string;
  logos: readonly { name: string; src: string }[];
};

export type SectorQuote = {
  text: string;
  name: string;
  designation: string;
  org: string;
  city: string;
};

export const trustedMeta = {
  number: "08",
  eyebrow: "Trusted on the ground",
  heading: "Trusted on the ground by",
  sideText:
    "Five kinds of places, one way of building. Pick a row on the board to see who we build for.",
  boardBrand: "GOPLAY · GROUNDS BOARD",
  boardSub: "WHO WE BUILD FOR",
  boardFootnote: "XX = GROUND COUNT TO BE CONFIRMED BY GOPLAY",
  ctaLabel: "See projects by sector",
  permissionNote: "Logos and quotes shown only with the client's permission.",
} as const;

// TODO(content): confirm sectors served, real ground counts, replace stock photos with GoPlay projects,
// and add client logos only with written permission.
export const sectors: readonly SectorItem[] = [
  {
    slug: "schools",
    word: "SCHOOLS",
    name: "SCHOOLS & COLLEGES",
    build: "MULTI-SPORT TRACK",
    grounds: null,
    photo: "/images/photos/basketball-rain.webp",
    line: "Courts and tracks planned around the school day and sports periods.",
    logos: [],
  },
  {
    slug: "academies",
    word: "CLUBS",
    name: "CLUBS & ACADEMIES",
    build: "TURF & COURTS",
    grounds: null,
    photo: "/images/photos/football-five-a-side.webp",
    line: "Match-grade turf and courts for daily coaching and weekend leagues.",
    logos: [],
  },
  {
    slug: "societies",
    word: "SOCIETIES",
    name: "HOUSING SOCIETIES",
    build: "BOX CRICKET PLAY",
    grounds: null,
    photo: "/images/photos/skating-track.webp",
    line: "Play areas, box cricket and multi-courts that residents share.",
    logos: [],
  },
  {
    slug: "municipal",
    word: "CITIES",
    name: "GOVT & MUNICIPAL",
    build: "STADIA & PARKS",
    grounds: null,
    photo: "/images/photos/track-aerial.webp",
    line: "Public grounds, tracks and parks built to tender specs.",
    logos: [],
  },
  {
    slug: "homes",
    word: "HOMES",
    name: "CORPORATES & HOMES",
    build: "PICKLEBALL & GYM",
    grounds: null,
    photo: "/images/photos/pickleball-indoor.webp",
    line: "Office courts, rooftop pickleball and private home grounds.",
    logos: [],
  },
];

// TODO(content): replace null with a real quote shared with written permission.
export const sectorQuote: SectorQuote | null = null;
