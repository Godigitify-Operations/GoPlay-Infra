import { cacheLife, cacheTag } from "next/cache";

export type IndustryColor =
  | "#0033B8"
  | "#00A9E0"
  | "#1B9800"
  | "#E6222E"
  | "#5A4FCF"
  | "#D99A00";

export type IndustryNavItem = {
  slug: string;
  name: string;
  shortName: string;
  line: string;
  color: IndustryColor;
  icon: string;
  cardImage: string;
  cardImageAlt: string;
  builds?: readonly string[];
  packageNames?: readonly string[];
  brochureUrl?: string | null;
  brochureName?: string | null;
  updatedAt?: string;
};

export type IndustryFact = {
  title: string;
  sub: string;
};

export type IndustryNeed = {
  icon: string;
  title: string;
  line: string;
};

export type IndustrySolution = {
  serviceSlug: string;
  title: string;
  line: string;
  image: string;
  imageAlt: string;
  href: string;
  isFeatured?: boolean;
};

export type IndustryPackage = {
  id: string;
  name: string;
  subtitle: string;
  items: readonly string[];
  priceFromPaise: number | null;
  isSuggested?: boolean;
};

export type IndustryGuideItem = {
  question: string;
  answer: string;
  isSample?: boolean;
};

export type IndustryFaq = {
  question: string;
  answer: string;
  isSample?: boolean;
};

export type IndustryProject = {
  slug: string;
  title: string;
  city: string;
  meta: string;
  image: string;
  imageAlt: string;
  industrySlugs: readonly string[];
  isSample?: boolean;
};

export type IndustryTestimonial = {
  industrySlug: string;
  quote: string;
  authorName: string;
  authorRole: string;
  photo?: string | null;
  videoUrl?: string | null;
  isSample?: boolean;
};

export type IndustryBrochure = {
  industrySlug: string;
  industryName: string;
  brochureUrl: string;
  brochureName: string;
  brochureSize?: number | null;
  isSample?: boolean;
};

export type IndustryHubSummary = IndustryNavItem & {
  builds: readonly string[];
  brochureUrl?: string | null;
  brochureName?: string | null;
};

export type IndustryHubContent = {
  eyebrow: string;
  h1Line1: string;
  h1Line2: string;
  sub: string;
  statementParts: readonly string[];
  statementGrey: string;
  processSteps: readonly { icon: string; title: string; line: string }[];
  faqs: readonly IndustryFaq[];
  seoTitle: string;
  seoDescription: string;
};

export type IndustryHubPayload = {
  hub: IndustryHubContent;
  industries: readonly IndustryHubSummary[];
  projects: readonly IndustryProject[];
  testimonials: readonly IndustryTestimonial[];
  brochures: readonly IndustryBrochure[];
};

export type IndustryDetailPayload = {
  industry: IndustryHubSummary & {
    heroImage: string;
    heroImageAlt: string;
    heroTitle: string;
    heroSub: string;
    introStatement: string;
    quoteButtonLabel: string;
    facts: readonly IndustryFact[];
    checklistUrl?: string | null;
    checklistTitle?: string | null;
    videoUrl?: string | null;
    seoTitle: string;
    seoDescription: string;
    ogImageUrl: string;
    orderIndex: number;
    totalCount: number;
  };
  prevIndustry: IndustryNavItem | null;
  nextIndustry: IndustryNavItem | null;
  needs: readonly IndustryNeed[];
  solutions: readonly IndustrySolution[];
  packages: readonly IndustryPackage[];
  guideItems: readonly IndustryGuideItem[];
  projects: readonly IndustryProject[];
  testimonial: IndustryTestimonial | null;
  faqs: readonly IndustryFaq[];
  others: readonly IndustryNavItem[];
};

const API_BASE =
  process.env.API_URL?.replace(/\/$/, "") ||
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "";

/* ───────────────────────────────────────────────────────────────────────────
 * Seed data (spec §2.4) — used as fallback until FastAPI endpoints go live.
 * Money stays null ("Custom quote"), and unconfirmed items carry isSample.
 * ─────────────────────────────────────────────────────────────────────────── */

const SEED_HUB: IndustryHubContent = {
  eyebrow: "INDUSTRIES",
  h1Line1: "Built for every",
  h1Line2: "ground.",
  sub: "Schools, societies, academies, cities, offices and resorts. Each one plays differently, so we plan each one differently.",
  statementParts: ["From a", "school ground to a", "society court and a", "city track,"],
  statementGrey: "one team plans it, builds it and looks after it.",
  processSteps: [
    {
      icon: "map-pin",
      title: "Free site visit",
      line: "We measure the space, check the base and listen to how it will be used.",
    },
    {
      icon: "layers",
      title: "Design and quote",
      line: "A layout drawing, the right surface and a clear written quote.",
    },
    {
      icon: "users",
      title: "Build",
      line: "Our own crew installs, with photo updates at each stage.",
    },
    {
      icon: "shield",
      title: "Care",
      line: "Handover, a care sheet, warranty and yearly checks.",
    },
  ],
  faqs: [
    {
      question: "Do you work outside my city?",
      answer:
        "Yes. We visit and build across India. Ask for a free site visit and we plan the work with a local crew.",
      isSample: true,
    },
    {
      question: "My kind of place is not listed. Can you help?",
      answer:
        "Yes. Tell us about your ground, roof or indoor hall and our team suggests the right surface and layout.",
    },
    {
      question: "Can one project mix things from different pages?",
      answer:
        "Of course. Schools, societies and campuses often combine a multi-sport court, turf and a play area in one quote.",
    },
    {
      question: "How do I get a price?",
      answer:
        "Send a short quote request with your space, sport and city. After a site visit you receive a clear written quote.",
    },
  ],
  seoTitle: "Industries — Sports Grounds & Play Areas",
  seoDescription:
    "Sports courts, turf, play areas and running tracks built for schools, societies, academies, cities, offices and resorts across India.",
};

type SeedIndustryRecord = IndustryHubSummary & {
  heroImage: string;
  heroImageAlt: string;
  heroTitle: string;
  heroSub: string;
  introStatement: string;
  quoteButtonLabel: string;
  facts: readonly IndustryFact[];
  checklistUrl?: string | null;
  checklistTitle?: string | null;
  needs: readonly IndustryNeed[];
  solutions: readonly IndustrySolution[];
  packages: readonly IndustryPackage[];
  guideItems: readonly IndustryGuideItem[];
  faqs: readonly IndustryFaq[];
  testimonial: IndustryTestimonial | null;
};

const SEED_INDUSTRIES: readonly SeedIndustryRecord[] = [
  {
    slug: "schools-and-colleges",
    name: "Schools and colleges",
    shortName: "Schools",
    line: "Safe, tough grounds that take a whole school day, every day.",
    color: "#0033B8",
    icon: "school",
    cardImage: "/images/photos/football-five-a-side.webp",
    cardImageAlt: "Five-a-side football match on a floodlit turf",
    heroImage: "/images/photos/football-corner.webp",
    heroImageAlt: "Corner of a green artificial turf football pitch with a goal",
    heroTitle: "Schools and colleges",
    heroSub:
      "Safe surfaces, many sports in limited space, and work planned around your term. One team from site visit to handover.",
    introStatement:
      "Grounds that take a whole school day, every day, and still look new on sports day.",
    quoteButtonLabel: "Get a quote for my school",
    builds: ["Multi-sport court", "Football turf", "Playground"],
    facts: [
      { title: "Free site visit", sub: "across India" },
      { title: "Holiday builds", sub: "work planned around term" },
      { title: "One team", sub: "design, supply, install, care" },
    ],
    checklistTitle: "School planning checklist",
    checklistUrl: "#checklist-pending",
    brochureUrl: null,
    brochureName: "Schools & Colleges Brochure (PDF)",
    needs: [
      {
        icon: "shield",
        title: "Safe for daily use",
        line: "Surfaces that cushion falls and stay grippy through a full school day.",
      },
      {
        icon: "layers",
        title: "Many sports, one space",
        line: "Lines and posts for 2 to 4 sports, on a single court.",
      },
      {
        icon: "check",
        title: "Build in phases",
        line: "Start with one court and add more as the budget allows.",
      },
      {
        icon: "users",
        title: "Low upkeep",
        line: "Little cleaning and care, so school staff can manage it.",
      },
    ],
    solutions: [
      {
        serviceSlug: "court-systems",
        title: "Multi-sport court",
        line: "Basketball, volleyball and badminton lines on one PU court.",
        image: "/images/photos/basketball-colour.webp",
        imageAlt: "Aerial view of a basketball court in blue, red and yellow",
        href: "/services/court-systems",
        isFeatured: true,
      },
      {
        serviceSlug: "artificial-turf",
        title: "Football turf",
        line: "Artificial turf built for football and PE classes.",
        image: "/images/photos/football-stand.webp",
        imageAlt: "Artificial turf football pitch beside a covered stand",
        href: "/services/artificial-turf",
      },
      {
        serviceSlug: "outdoor-playground",
        title: "Playground",
        line: "Play stations with soft EPDM flooring.",
        image: "/images/photos/playground-tower.webp",
        imageAlt: "Blue and yellow playground tower with slides",
        href: "/services/outdoor-playground",
      },
      {
        serviceSlug: "epdm-and-rubber",
        title: "EPDM play flooring",
        line: "Cushioned, colourful safety flooring under swings and slides.",
        image: "/images/photos/rubber-tiles.webp",
        imageAlt: "Outdoor fitness equipment on red rubber safety tiles",
        href: "/services/epdm-and-rubber",
      },
      {
        serviceSlug: "wooden-flooring",
        title: "Indoor hall flooring",
        line: "Maple and synthetic courts for auditoriums and indoor games.",
        image: "/images/photos/badminton-wood-hall.webp",
        imageAlt: "Indoor sports hall with a polished wooden floor",
        href: "/services/wooden-flooring",
      },
    ],
    packages: [
      {
        id: "starter",
        name: "Starter",
        subtitle: "One court to begin",
        priceFromPaise: null,
        items: [
          "1 multi-sport court",
          "PU or acrylic surface",
          "Lines for 2 sports",
          "Site visit and layout plan",
        ],
      },
      {
        id: "standard",
        name: "Standard",
        subtitle: "Court and play area",
        priceFromPaise: null,
        isSuggested: true,
        items: [
          "Multi-sport court",
          "Kids' playground with EPDM",
          "Fencing around the court",
          "Line marking for 4 sports",
        ],
      },
      {
        id: "complete",
        name: "Complete",
        subtitle: "A full sports campus",
        priceFromPaise: null,
        items: [
          "Football turf or ground",
          "Running track",
          "Courts and playground",
          "Floodlights and care plan",
        ],
      },
    ],
    guideItems: [
      {
        question: "How much space do we need?",
        answer:
          "A single multi-sport court fits in about the area of a basketball court. Share your plot size and we suggest what fits.",
        isSample: true,
      },
      {
        question: "Which surface is best for daily school use?",
        answer:
          "Acrylic and PU courts work well for basketball, volleyball and PE; artificial turf suits football and cricket; EPDM cushions kids' play areas.",
      },
      {
        question: "Can we build in phases?",
        answer:
          "Yes. We plan the full campus layout first so later courts, tracks or lighting drop in cleanly without redoing earlier base work.",
      },
      {
        question: "How long does the work take?",
        answer:
          "Timeline depends on the area, base condition and weather. You get a clear schedule before work starts.",
      },
      {
        question: "What upkeep is needed?",
        answer:
          "Routine brushing and washing keep courts playing cleanly. Our Care team handles deep cleaning, line repainting and repairs.",
      },
    ],
    faqs: [
      {
        question: "Do you share drawings and documents for approval?",
        answer:
          "Yes. You get a layout drawing, specifications and a written quote to share with your management or board.",
      },
      {
        question: "Do you give a GST invoice?",
        answer:
          "Please confirm GST billing details and format with our sales team when requesting your quote.",
        isSample: true,
      },
      {
        question: "Is there a warranty?",
        answer:
          "Surface and installation warranty terms are confirmed in writing with your final quote.",
        isSample: true,
      },
    ],
    testimonial: {
      industrySlug: "schools-and-colleges",
      quote: "A real quote from a school client goes here.",
      authorName: "Name, Principal",
      authorRole: "School name, city",
      isSample: true,
    },
  },
  {
    slug: "builders-and-societies",
    name: "Builders and societies",
    shortName: "Societies",
    line: "Shared courts and play zones residents actually use day and night.",
    color: "#00A9E0",
    icon: "building",
    cardImage: "/images/photos/tennis-towers.webp",
    cardImageAlt: "Fenced tennis courts beside residential towers",
    heroImage: "/images/photos/tennis-towers.webp",
    heroImageAlt: "Fenced tennis courts beside residential towers",
    heroTitle: "Builders and societies",
    heroSub:
      "Compact multi-sport courts, safe kids' play areas and outdoor gyms built for busy residential communities.",
    introStatement:
      "Shared amenities that stay safe, quiet and well-lit, every evening of the week.",
    quoteButtonLabel: "Get a quote for my society",
    builds: ["Multi-sport court", "Kids play area", "Outdoor gym"],
    facts: [
      { title: "Free site visit", sub: "across India" },
      { title: "Compact layouts", sub: "podiums, terraces & parks" },
      { title: "One team", sub: "design, supply, install, care" },
    ],
    needs: [
      {
        icon: "shield",
        title: "All-age safety",
        line: "Rounded equipment and shock-absorbing floors for children and seniors.",
      },
      {
        icon: "layers",
        title: "Space-smart design",
        line: "Combine pickleball, badminton and basketball in one shared deck.",
      },
      {
        icon: "check",
        title: "Clean handovers",
        line: "Clear documentation ready for society committees and RWA boards.",
      },
      {
        icon: "users",
        title: "Low noise & upkeep",
        line: "Weather-ready surfaces built for low maintenance year round.",
      },
    ],
    solutions: [
      {
        serviceSlug: "pu-and-acrylic",
        title: "PU & acrylic courts",
        line: "Cushioned multi-sport courts for podiums and clubhouses.",
        image: "/images/photos/basketball-campus.webp",
        imageAlt: "Blue outdoor basketball court on a campus",
        href: "/services/pu-and-acrylic",
        isFeatured: true,
      },
      {
        serviceSlug: "slides-swings-seesaws",
        title: "Play zones",
        line: "HDPE play systems, swings and slides with EPDM safety flooring.",
        image: "/images/photos/playground-green.webp",
        imageAlt: "Green playground slides in a shaded park",
        href: "/services/slides-swings-seesaws",
      },
      {
        serviceSlug: "outdoor-gym",
        title: "Outdoor gym",
        line: "Durable open-air fitness equipment for society walking tracks.",
        image: "/images/photos/rubber-tiles-gym.webp",
        imageAlt: "Outdoor gym station on red rubber safety tiles",
        href: "/services/outdoor-gym",
      },
    ],
    packages: [
      {
        id: "society-starter",
        name: "Starter",
        subtitle: "Compact play corner",
        priceFromPaise: null,
        items: ["Kids play station", "EPDM safety flooring", "Site layout plan"],
      },
      {
        id: "society-standard",
        name: "Standard",
        subtitle: "Court + play area",
        priceFromPaise: null,
        isSuggested: true,
        items: [
          "Multi-sport acrylic court",
          "Fencing and night lighting",
          "Play zone with soft flooring",
        ],
      },
      {
        id: "society-complete",
        name: "Complete",
        subtitle: "Full clubhouse deck",
        priceFromPaise: null,
        items: [
          "Multi-sport & pickleball courts",
          "Outdoor gym zone",
          "Seating benches & care plan",
        ],
      },
    ],
    guideItems: [
      {
        question: "Can courts be built on podiums or rooftops?",
        answer:
          "Yes, with proper waterproofing and drainage checks during our site visit.",
      },
      {
        question: "Do you work with society committees and architects?",
        answer:
          "Yes. We provide CAD layouts, material specs and clear phase-wise quotations for board approvals.",
      },
    ],
    faqs: [
      {
        question: "Can you resurface our existing society court?",
        answer:
          "Yes. Our team inspects the base first and recommends repair or fresh acrylic/PU resurfacing.",
      },
    ],
    testimonial: {
      industrySlug: "builders-and-societies",
      quote: "A real quote from a society client goes here.",
      authorName: "Name, Committee Secretary",
      authorRole: "Society name, city",
      isSample: true,
    },
  },
  {
    slug: "sports-academies",
    name: "Sports academies",
    shortName: "Academies",
    line: "Pro-grade courts and turf built for coaching, matches and evening batches.",
    color: "#1B9800",
    icon: "medal",
    cardImage: "/images/photos/tennis-stadium.webp",
    cardImageAlt: "Tennis match on a blue and green stadium court",
    heroImage: "/images/photos/tennis-stadium.webp",
    heroImageAlt: "Tennis match on a blue and green stadium court",
    heroTitle: "Sports academies",
    heroSub:
      "True bounce, consistent grip, cricket nets and lighting engineered for heavy daily coaching schedules.",
    introStatement:
      "Consistent bounce and grip, session after session, from dawn drills to floodlit finals.",
    quoteButtonLabel: "Get a quote for my academy",
    builds: ["Tennis courts", "Cricket nets", "Football turf"],
    facts: [
      { title: "Free site visit", sub: "across India" },
      { title: "Consistent play", sub: "true bounce & grip" },
      { title: "One team", sub: "design, supply, install, care" },
    ],
    needs: [
      {
        icon: "shield",
        title: "Joint-friendly play",
        line: "Shock-absorbing systems suited for multi-hour coaching blocks.",
      },
      {
        icon: "layers",
        title: "Multi-bay setups",
        line: "Parallel courts, net cages and turf lanes sized for maximum batches.",
      },
      {
        icon: "check",
        title: "Evening visibility",
        line: "Glare-managed floodlight layouts for night bookings.",
      },
      {
        icon: "users",
        title: "Built to last",
        line: "High-wear surfaces backed by practical upkeep plans.",
      },
    ],
    solutions: [
      {
        serviceSlug: "court-systems",
        title: "Tennis & pickleball courts",
        line: "Multi-layer acrylic courts with crisp regulation markings.",
        image: "/images/photos/tennis-blue.webp",
        imageAlt: "Blue and green hard tennis courts beside trees",
        href: "/services/court-systems",
        isFeatured: true,
      },
      {
        serviceSlug: "artificial-turf",
        title: "Box cricket & football turf",
        line: "Durable turf systems with cages, netting and drainage.",
        image: "/images/photos/cricket-nets-green.webp",
        imageAlt: "Cricket practice nets over bright green turf lanes",
        href: "/services/artificial-turf",
      },
      {
        serviceSlug: "wooden-flooring",
        title: "Indoor badminton courts",
        line: "BWF-style wooden and synthetic mat court installations.",
        image: "/images/photos/badminton-hall.webp",
        imageAlt: "Indoor badminton courts with teal synthetic flooring",
        href: "/services/wooden-flooring",
      },
    ],
    packages: [
      {
        id: "acad-starter",
        name: "Starter",
        subtitle: "Single coaching court",
        priceFromPaise: null,
        items: ["Regulation court surface", "Poles & nets", "Site layout plan"],
      },
      {
        id: "acad-standard",
        name: "Standard",
        subtitle: "Multi-lane facility",
        priceFromPaise: null,
        isSuggested: true,
        items: ["2–3 courts or turf bays", "Perimeter fencing", "LED lighting plan"],
      },
      {
        id: "acad-complete",
        name: "Complete",
        subtitle: "Full academy venue",
        priceFromPaise: null,
        items: ["Courts, turf & nets", "Team seating & gear", "Annual care plan"],
      },
    ],
    guideItems: [
      {
        question: "How do I plan dimensions for multiple courts?",
        answer:
          "Share your plot boundaries and we draft run-off clearances, walkways and orientation to reduce sun glare.",
      },
    ],
    faqs: [
      {
        question: "Do you supply bowling machines and practice nets too?",
        answer:
          "Yes. Browse our Nets, cages & poles and Bowling machines pages to bundle them into one quote.",
      },
    ],
    testimonial: null,
  },
  {
    slug: "municipal-and-government",
    name: "Municipal and government",
    shortName: "Public",
    line: "Parks, tracks and open gyms built for heavy daily public use.",
    color: "#E6222E",
    icon: "city",
    cardImage: "/images/photos/track-aerial.webp",
    cardImageAlt: "Aerial view of a blue athletics track around a field",
    heroImage: "/images/photos/track-grandstand.webp",
    heroImageAlt: "Red running track in front of a grandstand",
    heroTitle: "Municipal and government",
    heroSub:
      "Public running tracks, community playgrounds and heavy-duty open-air fitness parks engineered for high footfall.",
    introStatement:
      "Public spaces engineered for heavy daily use, simple repairs and lasting safety.",
    quoteButtonLabel: "Request a project quote",
    builds: ["Running track", "Park playground", "Open gym"],
    facts: [
      { title: "Free site visit", sub: "across India" },
      { title: "Clear specs", sub: "ready for tender reviews" },
      { title: "One team", sub: "design, supply, install, care" },
    ],
    needs: [
      {
        icon: "shield",
        title: "Heavy-duty builds",
        line: "Powder-coated steel and UV-stable surfaces for open public access.",
      },
      {
        icon: "layers",
        title: "Clear documentation",
        line: "Technical datasheets and drawings for procurement approvals.",
      },
      {
        icon: "check",
        title: "All-weather durability",
        line: "Fast-draining tracks and rust-resistant fixtures.",
      },
      {
        icon: "users",
        title: "Easy repairs",
        line: "Replaceable wear parts keep community parks open longer.",
      },
    ],
    solutions: [
      {
        serviceSlug: "grounds-and-tracks",
        title: "Running tracks",
        line: "Synthetic tracks for stadiums, colleges and public parks.",
        image: "/images/photos/track-lanes.webp",
        imageAlt: "Numbered lanes on a red synthetic running track",
        href: "/services/grounds-and-tracks",
        isFeatured: true,
      },
      {
        serviceSlug: "outdoor-playground",
        title: "Park playgrounds",
        line: "Inclusive play stations with EPDM safety flooring.",
        image: "/images/photos/playground-park-india.webp",
        imageAlt: "Playground slide tower in a public park",
        href: "/services/outdoor-playground",
      },
    ],
    packages: [],
    guideItems: [],
    faqs: [
      {
        question: "Can you share technical specs for tender files?",
        answer:
          "Yes. Request specs from our Contact or Quote page and we share verified datasheets for your project scope.",
      },
    ],
    testimonial: null,
  },
  {
    slug: "corporate-campuses",
    name: "Corporate campuses",
    shortName: "Corporate",
    line: "Courts and fitness zones that teams actually use after work.",
    color: "#5A4FCF",
    icon: "users",
    cardImage: "/images/photos/badminton-wood-hall.webp",
    cardImageAlt: "Indoor sports hall with a polished wooden floor",
    heroImage: "/images/photos/badminton-wood-hall.webp",
    heroImageAlt: "Indoor sports hall with a polished wooden floor",
    heroTitle: "Corporate campuses",
    heroSub:
      "Rooftop turf, badminton courts, pickleball bays and active break-out zones for modern offices and tech parks.",
    introStatement:
      "Active break-out spaces that bring teams together, before and after work.",
    quoteButtonLabel: "Get a quote for my campus",
    builds: ["Football turf", "Pickleball court", "Indoor gym"],
    facts: [
      { title: "Free site visit", sub: "across India" },
      { title: "Clean install", sub: "planned around office hours" },
      { title: "One team", sub: "design, supply, install, care" },
    ],
    needs: [
      {
        icon: "shield",
        title: "Office-hour friendly",
        line: "Planned installation phases that keep campus movement smooth.",
      },
      {
        icon: "layers",
        title: "Compact formats",
        line: "Pickleball, box cricket and badminton tailored to terraces and yards.",
      },
      {
        icon: "check",
        title: "Clean finish",
        line: "Sharp colour palettes and fencing that match campus architecture.",
      },
      {
        icon: "users",
        title: "Minimal upkeep",
        line: "Low-maintenance surfaces ready for tournaments and weekly clubs.",
      },
    ],
    solutions: [
      {
        serviceSlug: "court-systems",
        title: "Pickleball & badminton",
        line: "Crisp outdoor and indoor courts built for evening leagues.",
        image: "/images/photos/pickleball-indoor.webp",
        imageAlt: "Indoor pickleball courts in blue and green",
        href: "/services/court-systems",
        isFeatured: true,
      },
      {
        serviceSlug: "artificial-turf",
        title: "Rooftop turf & futsal",
        line: "Lightweight drainage-ready turf for terrace recreation.",
        image: "/images/photos/football-cage.webp",
        imageAlt: "Fenced small-sided artificial turf football pitch",
        href: "/services/artificial-turf",
      },
    ],
    packages: [],
    guideItems: [],
    faqs: [],
    testimonial: null,
  },
  {
    slug: "resorts-and-clubs",
    name: "Resorts and clubs",
    shortName: "Resorts",
    line: "Courts, greens and play zones that guests remember.",
    color: "#D99A00",
    icon: "star",
    cardImage: "/images/photos/pickleball-aerial.webp",
    cardImageAlt: "Aerial view of eight outdoor pickleball courts",
    heroImage: "/images/photos/pickleball-courts.webp",
    heroImageAlt: "Outdoor pickleball courts in blue and green",
    heroTitle: "Resorts and clubs",
    heroSub:
      "Design-led tennis, pickleball, kids' play corners and outdoor seating that elevate guest stays.",
    introStatement:
      "Outdoor recreation that looks effortless, photographs beautifully and stands up to weather.",
    quoteButtonLabel: "Get a quote for my property",
    builds: ["Tennis court", "Pickleball court", "Kids play area"],
    facts: [
      { title: "Free site visit", sub: "across India" },
      { title: "Custom colours", sub: "matched to property palette" },
      { title: "One team", sub: "design, supply, install, care" },
    ],
    needs: [
      {
        icon: "shield",
        title: "Guest-ready finish",
        line: "Clean edges, balanced colours and tidy perimeter fencing.",
      },
      {
        icon: "layers",
        title: "Family appeal",
        line: "Pair adult courts with safe kids' play zones nearby.",
      },
      {
        icon: "check",
        title: "Weather resilient",
        line: "Quick-drying acrylic and turf suited to seasonal rains.",
      },
      {
        icon: "users",
        title: "Quiet installation",
        line: "Scheduled phases to minimize disruption to guests.",
      },
    ],
    solutions: [
      {
        serviceSlug: "court-systems",
        title: "Resort pickleball & tennis",
        line: "Custom-tinted courts blended seamlessly with landscaping.",
        image: "/images/photos/tennis-cyan.webp",
        imageAlt: "Bright blue outdoor hard tennis court",
        href: "/services/court-systems",
        isFeatured: true,
      },
      {
        serviceSlug: "outdoor-playground",
        title: "Kids play corners",
        line: "Safe, attractive play stations with soft flooring.",
        image: "/images/photos/playground-yellow.webp",
        imageAlt: "Climbing frame and slide on yellow safety flooring",
        href: "/services/outdoor-playground",
      },
    ],
    packages: [],
    guideItems: [],
    faqs: [],
    testimonial: null,
  },
];

const SEED_PROJECTS: readonly IndustryProject[] = [
  {
    slug: "sample-school-football-turf",
    title: "School football turf",
    city: "Jaipur",
    meta: "Artificial turf · 18,000 sq ft",
    image: "/images/photos/football-corner.webp",
    imageAlt: "Corner of a green artificial turf football pitch with a goal",
    industrySlugs: ["schools-and-colleges", "corporate-campuses"],
    isSample: true,
  },
  {
    slug: "sample-society-multi-sport-court",
    title: "Society basketball court",
    city: "Gurugram",
    meta: "PU / acrylic · 6,500 sq ft",
    image: "/images/photos/basketball-campus.webp",
    imageAlt: "Blue outdoor basketball court on a campus",
    industrySlugs: ["builders-and-societies", "schools-and-colleges"],
    isSample: true,
  },
  {
    slug: "sample-park-playground",
    title: "Academy tennis courts",
    city: "Pune",
    meta: "Acrylic hard court · 2 courts",
    image: "/images/photos/tennis-blue.webp",
    imageAlt: "Blue and green hard tennis courts beside trees",
    industrySlugs: ["sports-academies", "resorts-and-clubs"],
    isSample: true,
  },
  {
    slug: "sample-campus-running-track",
    title: "Campus running track",
    city: "Lucknow",
    meta: "PU synthetic track · 400 m",
    image: "/images/photos/track-lanes.webp",
    imageAlt: "Numbered lanes on a red synthetic running track",
    industrySlugs: ["municipal-and-government", "schools-and-colleges"],
    isSample: true,
  },
];

const SEED_REDIRECTS: Record<string, string> = {
  schools: "schools-and-colleges",
  societies: "builders-and-societies",
  academies: "sports-academies",
  municipal: "municipal-and-government",
  homes: "corporate-campuses",
};

function toNavItem(ind: SeedIndustryRecord): IndustryNavItem {
  return {
    slug: ind.slug,
    name: ind.name,
    shortName: ind.shortName,
    line: ind.line,
    color: ind.color,
    icon: ind.icon,
    cardImage: ind.cardImage,
    cardImageAlt: ind.cardImageAlt,
    builds: ind.builds,
    packageNames: ind.packages.map((p) => p.name),
    brochureUrl: ind.brochureUrl ?? null,
    brochureName: ind.brochureName ?? null,
  };
}

function toHubSummary(ind: SeedIndustryRecord): IndustryHubSummary {
  return {
    ...toNavItem(ind),
    builds: ind.builds,
    brochureUrl: ind.brochureUrl ?? null,
    brochureName: ind.brochureName ?? null,
  };
}

export async function getIndustriesNav(): Promise<IndustryNavItem[]> {
  "use cache";
  cacheTag("industries");
  cacheLife("hours");

  if (API_BASE) {
    try {
      const res = await fetch(`${API_BASE}/api/industries/nav`);
      if (res.ok) {
        return (await res.json()) as IndustryNavItem[];
      }
    } catch {
      // Fall back to seed data while backend is offline.
    }
  }
  return SEED_INDUSTRIES.map(toNavItem);
}

export async function getIndustriesHub(): Promise<IndustryHubPayload> {
  "use cache";
  cacheTag("industries");
  cacheLife("hours");

  if (API_BASE) {
    try {
      const res = await fetch(`${API_BASE}/api/industries`);
      if (res.ok) {
        return (await res.json()) as IndustryHubPayload;
      }
    } catch {
      // Fall back to seed data while backend is offline.
    }
  }

  const testimonials = SEED_INDUSTRIES.map((i) => i.testimonial).filter(
    (t): t is IndustryTestimonial => Boolean(t),
  );

  // Only include brochures when a real PDF URL exists.
  const brochures: IndustryBrochure[] = SEED_INDUSTRIES.filter((i) =>
    Boolean(i.brochureUrl),
  ).map((i) => ({
    industrySlug: i.slug,
    industryName: i.name,
    brochureUrl: i.brochureUrl!,
    brochureName: i.brochureName ?? `${i.name} Brochure (PDF)`,
  }));

  return {
    hub: SEED_HUB,
    industries: SEED_INDUSTRIES.map(toHubSummary),
    projects: SEED_PROJECTS,
    testimonials,
    brochures,
  };
}

export async function getIndustryDetail(
  slug: string,
): Promise<
  | { kind: "ok"; data: IndustryDetailPayload }
  | { kind: "redirect"; to: string }
  | { kind: "not_found" }
> {
  "use cache";
  cacheTag("industries", `industry:${slug}`);
  cacheLife("hours");

  if (API_BASE) {
    try {
      const res = await fetch(`${API_BASE}/api/industries/${encodeURIComponent(slug)}`);
      if (res.status === 404) return { kind: "not_found" };
      if (res.ok) {
        const json = (await res.json()) as
          | { redirect?: string }
          | IndustryDetailPayload;
        if ("redirect" in json && typeof json.redirect === "string") {
          return { kind: "redirect", to: json.redirect };
        }
        return { kind: "ok", data: json as IndustryDetailPayload };
      }
    } catch {
      // Fall back to seed data while backend is offline.
    }
  }

  if (slug in SEED_REDIRECTS) {
    return { kind: "redirect", to: SEED_REDIRECTS[slug] };
  }

  const idx = SEED_INDUSTRIES.findIndex((i) => i.slug === slug);
  if (idx < 0) return { kind: "not_found" };

  const current = SEED_INDUSTRIES[idx];
  const total = SEED_INDUSTRIES.length;
  const prev =
    total > 1 ? toNavItem(SEED_INDUSTRIES[(idx - 1 + total) % total]) : null;
  const next = total > 1 ? toNavItem(SEED_INDUSTRIES[(idx + 1) % total]) : null;
  const others = SEED_INDUSTRIES.filter((_, i) => i !== idx).map(toNavItem);

  const projects = SEED_PROJECTS.filter((p) =>
    p.industrySlugs.includes(current.slug),
  ).slice(0, 3);

  return {
    kind: "ok",
    data: {
      industry: {
        ...toHubSummary(current),
        heroImage: current.heroImage,
        heroImageAlt: current.heroImageAlt,
        heroTitle: current.heroTitle,
        heroSub: current.heroSub,
        introStatement: current.introStatement,
        quoteButtonLabel: current.quoteButtonLabel,
        facts: current.facts,
        checklistUrl: current.checklistUrl ?? null,
        checklistTitle: current.checklistTitle ?? null,
        videoUrl: null,
        seoTitle: `${current.name} — Sports Grounds & Play Areas`,
        seoDescription: current.heroSub,
        ogImageUrl: current.heroImage,
        orderIndex: idx + 1,
        totalCount: total,
      },
      prevIndustry: prev,
      nextIndustry: next,
      needs: current.needs,
      solutions: current.solutions,
      packages: current.packages,
      guideItems: current.guideItems,
      projects,
      testimonial: current.testimonial,
      faqs: current.faqs,
      others,
    },
  };
}
