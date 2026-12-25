import { routes } from "@/config/routes";

// TODO(content): Replace placeholder stats, phone, prices, standard sizes, and photos
// with real GoPlay Infra CMS / API data when confirmed.

export const homeData = {
  contact: {
    phone: "+91 98765 43210", // TODO(content)
    phoneHref: "tel:+919876543210",
  },

  hero: {
    eyebrow: "Sports and play infrastructure · India",
    titleBefore: "Build spaces where every ",
    titleHighlight: "game",
    titleAfter: " begins.",
    subtitle:
      "From a dusty plot to a match-ready ground. Turf, courts, tracks and playgrounds, designed and built by one team across India.",
    primaryCta: { label: "Get a free quote", href: routes.public.quote },
    secondaryCta: { label: "Call us", href: "tel:+919876543210" }, // TODO(content)
    before: {
      image: "/images/home/goplay-court-before.jpg",
      tallImage: "/images/home/goplay-court-before-tall.jpg",
      alt: "Empty, cracked concrete ground before the work",
      label: "Before · dusty plot",
    },
    after: {
      image: "/images/home/goplay-court-after.jpg",
      tallImage: "/images/home/goplay-court-after-tall.jpg",
      alt: "The same ground as a finished blue and green tennis court under floodlights",
      label: "After · GoPlay turf",
    },
    slider: {
      label: "Compare the ground before and after",
      hint: "Drag to build the ground",
      dragging: "Building the ground...",
    },
    // 8 sports in the hero carousel. Each slide supports its own before/after pair.
    // Football, Cricket, Basketball, Tennis, Badminton, and Pickleball use matched pixel-aligned pairs.
    // TODO(content): generate matching after edits for Athletics and Playground when quota resets.
    slides: [
      {
        id: "football",
        sport: "Football",
        before: {
          image: "/images/home/football-before.jpg",
          tallImage: "/images/home/football-before.jpg",
          alt: "Empty dusty mud plot before football turf installation",
          label: "Before · dusty plot",
        },
        after: {
          image: "/images/home/football-after.jpg",
          tallImage: "/images/home/football-after.jpg",
          alt: "Finished 7-a-side green artificial football turf with floodlights on",
          label: "After · Football turf",
        },
      },
      {
        id: "cricket",
        sport: "Cricket",
        before: {
          image: "/images/home/cricket-before.jpg",
          tallImage: "/images/home/cricket-before.jpg",
          alt: "Empty rooftop plot before box cricket arena installation",
          label: "Before · bare rooftop",
        },
        after: {
          image: "/images/home/cricket-after.jpg",
          tallImage: "/images/home/cricket-after.jpg",
          alt: "Finished rooftop box cricket arena with turf, netting, and floodlights",
          label: "After · Box cricket",
        },
      },
      {
        id: "basketball",
        sport: "Basketball",
        before: {
          image: "/images/home/basketball-before.jpg",
          tallImage: "/images/home/basketball-before.jpg",
          alt: "Cracked faded concrete court before basketball court build",
          label: "Before · cracked court",
        },
        after: {
          image: "/images/home/basketball-after.jpg",
          tallImage: "/images/home/basketball-after.jpg",
          alt: "Finished blue and red acrylic basketball court with students playing",
          label: "After · Basketball court",
        },
      },
      {
        id: "tennis",
        sport: "Tennis",
        before: {
          image: "/images/home/goplay-court-before.jpg",
          tallImage: "/images/home/goplay-court-before-tall.jpg",
          alt: "Empty, cracked concrete ground before tennis court build",
          label: "Before · dusty plot",
        },
        after: {
          image: "/images/home/goplay-court-after.jpg",
          tallImage: "/images/home/goplay-court-after-tall.jpg",
          alt: "Finished blue and green tennis court under floodlights",
          label: "After · Tennis court",
        },
      },
      {
        id: "badminton",
        sport: "Badminton",
        before: {
          image: "/images/home/badminton-before.jpg",
          tallImage: "/images/home/badminton-before.jpg",
          alt: "Empty indoor hall with stained cement floor before badminton court",
          label: "Before · bare hall",
        },
        after: {
          image: "/images/home/badminton-after.jpg",
          tallImage: "/images/home/badminton-after.jpg",
          alt: "Finished green synthetic PU indoor badminton court with LED lights",
          label: "After · Badminton court",
        },
      },
      {
        id: "pickleball",
        sport: "Pickleball",
        before: {
          image: "/images/home/pickleball-before.jpg",
          tallImage: "/images/home/pickleball-before.jpg",
          alt: "Cracked concrete area in housing society before pickleball courts",
          label: "Before · cracked concrete",
        },
        after: {
          image: "/images/home/pickleball-after.jpg",
          tallImage: "/images/home/pickleball-after.jpg",
          alt: "Two finished blue and green acrylic pickleball courts under floodlights",
          label: "After · Pickleball courts",
        },
      },
      {
        id: "athletics",
        sport: "Athletics",
        before: {
          image: "/images/home/athletics-before.jpg",
          tallImage: "/images/home/athletics-before.jpg",
          alt: "Dusty brown mud track around a dry school field",
          label: "Before · mud track",
        },
        after: {
          image: "/images/catalogue/athletics.jpg",
          tallImage: "/images/catalogue/athletics.jpg",
          alt: "Finished synthetic athletics running track",
          label: "After · Athletics track",
        },
      },
      {
        id: "playground",
        sport: "Playground",
        before: {
          image: "/images/home/playground-before.jpg",
          tallImage: "/images/home/playground-before.jpg",
          alt: "Empty dusty corner of a residential garden before playground",
          label: "Before · bare corner",
        },
        after: {
          image: "/images/catalogue/playground.jpg",
          tallImage: "/images/catalogue/playground.jpg",
          alt: "Finished outdoor kids playground with safe EPDM flooring",
          label: "After · Playground",
        },
      },
    ],
    stats: [
      { value: "26", label: "products" },
      { value: "19", label: "services" },
      { value: "1", label: "team, design to handover" },
      { value: "Pan-India", label: "free site visits" },
    ],
  },

  whoWeAre: {
    heading: "One team for the whole job",
    text: "A sports ground often needs a base contractor, a surface supplier and an equipment dealer. GoPlay Infra does all three jobs. We measure your site, plan the layout, supply the materials and install them, so you have one team to call.",
    link: { label: "More about us", href: routes.public.about },
    // Single constant for the ground photo. Keep null until the real photo is ready.
    image: null as string | null,
    imageAlt: "GoPlay Infra sports ground built by one team",
    panels: ["Base work", "Surface", "Equipment"] as const,
    badge: "One team",
    // Keep values null until GoPlay confirms real figures. Null stats stay hidden.
    stats: [
      { value: null as number | null, label: "projects completed" },
      { value: null as number | null, label: "cities served" },
      { value: null as number | null, label: "years of work" },
    ],
  },

  // TODO(content): Replace placeholder items, numbers, and pins with confirmed GoPlay data.
  trustStrip: [
    {
      id: "gst",
      title: "GST billing",
      text: "Clear, itemised invoices",
    },
    {
      id: "india",
      title: "Pan-India installation",
      text: "Our own crews, any city",
    },
    {
      id: "materials",
      title: "Certified materials",
      text: "Tested turf, PU and EPDM",
    },
    {
      id: "care",
      title: "Care after handover",
      text: "Maintenance and repair plans",
    },
  ],

  marquee: [
    { label: "Cricket", dotColor: "#0033B8" },
    { label: "Football", dotColor: "#1B9800" },
    { label: "Basketball", dotColor: "#E6222E" },
    { label: "Tennis", dotColor: "#FFCC0D" },
    { label: "Athletics", dotColor: "#00A9E0" },
    { label: "Hockey", dotColor: "#0033B8" },
    { label: "Badminton", dotColor: "#1B9800" },
    { label: "Skating", dotColor: "#E6222E" },
    { label: "Kabaddi", dotColor: "#FFCC0D" },
    { label: "Playgrounds", dotColor: "#00A9E0" },
    { label: "Outdoor gyms", dotColor: "#1B9800" },
  ],

  sportPicker: {
    eyebrow: "Choose your sport",
    title: "Every sport. Every court.",
    subtitle:
      "Pick a sport to see recommended surfaces, standard dimensions, and indicative starting rates.",
    sports: [
      {
        slug: "football",
        name: "Football",
        sizePill: "Custom size", // TODO(content): confirm standard size pill
        meta: "3 surfaces · from ₹95/sq ft", // TODO(content)
        image: "/images/catalogue/football.jpg",
        href: routes.public.product("football"),
      },
      {
        slug: "cricket",
        name: "Cricket",
        sizePill: "Custom size", // TODO(content)
        meta: "3 surfaces · from ₹85/sq ft", // TODO(content)
        image: "/images/catalogue/cricket.jpg",
        href: routes.public.product("cricket"),
      },
      {
        slug: "basketball",
        name: "Basketball",
        sizePill: "Standard size", // TODO(content)
        meta: "3 surfaces · from ₹110/sq ft", // TODO(content)
        image: "/images/catalogue/basketball.jpg",
        href: routes.public.product("basketball"),
      },
      {
        slug: "tennis",
        name: "Tennis",
        sizePill: "Standard size", // TODO(content)
        meta: "3 surfaces · from ₹120/sq ft", // TODO(content)
        image: "/images/catalogue/tennis.jpg",
        href: routes.public.product("tennis"),
      },
      {
        slug: "badminton",
        name: "Badminton",
        sizePill: "Standard size", // TODO(content)
        meta: "3 surfaces · from ₹135/sq ft", // TODO(content)
        image: "/images/catalogue/badminton.jpg",
        href: routes.public.product("badminton"),
      },
      {
        slug: "athletics",
        name: "Athletics",
        sizePill: "Custom size", // TODO(content)
        meta: "2 surfaces · from ₹165/sq ft", // TODO(content)
        image: "/images/catalogue/athletics.jpg",
        href: routes.public.product("athletics"),
      },
      {
        slug: "hockey",
        name: "Hockey",
        sizePill: "Standard size", // TODO(content)
        meta: "2 surfaces · from ₹105/sq ft", // TODO(content)
        image: "/images/menu-courts.jpg",
        href: routes.public.product("hockey"),
      },
      {
        slug: "playground",
        name: "Playground",
        sizePill: "Custom size", // TODO(content)
        meta: "3 surfaces · from ₹150/sq ft", // TODO(content)
        image: "/images/catalogue/playground.jpg",
        href: routes.public.product("kids-play"),
      },
    ],
  },

  products: {
    eyebrow: "Catalogue",
    title: "Everything a ground needs.",
    subtitle:
      "Filter by category to explore all 26 sports, flooring, play, training, and team merchandise products.",
    tabs: [
      { id: "all", label: "All" },
      { id: "sports", label: "Sports" },
      { id: "play-and-spaces", label: "Play and spaces" },
      { id: "training", label: "Training" },
      { id: "flooring", label: "Flooring" },
      { id: "merchandise", label: "Merchandise" },
    ],
    // TODO(content): confirm real spec badges and indicative starting rates
    specBySlug: {
      cricket: { badge: "All-weather", rate: "From ₹85/sq ft" },
      football: { badge: "UV-stable", rate: "From ₹95/sq ft" },
      badminton: { badge: "High grip", rate: "From ₹135/sq ft" },
      basketball: { badge: "Cushioned", rate: "From ₹110/sq ft" },
      tennis: { badge: "True bounce", rate: "From ₹120/sq ft" },
      "multi-sports": { badge: "4+ sports", rate: "From ₹115/sq ft" },
      athletics: { badge: "Porous track", rate: "From ₹165/sq ft" },
      "kids-play": { badge: "Impact safe", rate: "From ₹150/sq ft" },
      "t-shirts": { badge: "Custom logo", rate: "From ₹349" },
      trophies: { badge: "Bulk ready", rate: "From ₹499" },
    } as Record<string, { badge: string; rate?: string }>,
  },

  services: {
    eyebrow: "Turnkey execution",
    title: "One team, five core capabilities.",
    cta: { label: "Explore all services", href: routes.public.services },
    groups: [
      {
        number: "01",
        slug: "surfaces",
        name: "Surfaces and flooring",
        summary:
          "Artificial turf, PU & acrylic courts, EPDM rubber, sprung wooden flooring, vinyl sheets, and interlocking tiles.",
        image: "/images/catalogue/football.jpg",
        href: `${routes.public.services}#surfaces`,
      },
      {
        number: "02",
        slug: "play",
        name: "Play equipment",
        summary:
          "Outdoor playground towers, HDPE play systems, slides, swings, seesaws, and padded indoor soft play zones.",
        image: "/images/catalogue/playground.jpg",
        href: `${routes.public.services}#play`,
      },
      {
        number: "03",
        slug: "courts",
        name: "Courts, grounds and training",
        summary:
          "Complete court systems, running tracks, bowling machines, practice cages, nets, and regulation goal posts.",
        image: "/images/catalogue/basketball.jpg",
        href: `${routes.public.services}#courts`,
      },
      {
        number: "04",
        slug: "fitness",
        name: "Fitness",
        summary:
          "Weather-resistant outdoor gym stations designed for parks, housing societies, campuses, and walking tracks.",
        image: "/images/catalogue/tennis.jpg",
        href: `${routes.public.services}#fitness`,
      },
      {
        number: "05",
        slug: "furniture",
        name: "Furniture",
        summary:
          "Ergonomic school desks, classroom storage, spectator benches, and durable outdoor seating.",
        image: "/images/catalogue/wooden.jpg",
        href: `${routes.public.services}#furniture`,
      },
    ],
  },

  compareSurfaces: {
    eyebrow: "Compare models",
    title: "Which surface fits your ground?",
    subtitle:
      "Select up to 3 surfaces to compare sports compatibility, durability, upkeep, and indicative rates.",
    disclaimer:
      "Indicative prices. Final quote after a free site visit.", // TODO(content)
    surfaces: [
      {
        id: "artificial-turf",
        name: "Artificial turf",
        bestFor: "Football, cricket nets, hockey, landscaping",
        setting: "Outdoor",
        life: "8–10 years", // TODO(content)
        maintenance: "Low (occasional brushing)",
        price: "₹95–160 / sq ft", // TODO(content)
        image: "/images/catalogue/football.jpg",
      },
      {
        id: "pu-acrylic",
        name: "PU / acrylic",
        bestFor: "Basketball, tennis, multi-sport courts",
        setting: "Indoor & outdoor",
        life: "7–9 years", // TODO(content)
        maintenance: "Low (periodic wash)",
        price: "₹110–190 / sq ft", // TODO(content)
        image: "/images/menu-courts.jpg",
      },
      {
        id: "epdm-rubber",
        name: "EPDM rubber",
        bestFor: "Playgrounds, jogging tracks, kids zones",
        setting: "Outdoor",
        life: "8–12 years", // TODO(content)
        maintenance: "Very low",
        price: "₹150–260 / sq ft", // TODO(content)
        image: "/images/catalogue/playground.jpg",
      },
      {
        id: "wooden",
        name: "Wooden",
        bestFor: "Badminton, basketball, indoor halls",
        setting: "Indoor",
        life: "15+ years", // TODO(content)
        maintenance: "Moderate (re-polish)",
        price: "₹320–550 / sq ft", // TODO(content)
        image: "/images/catalogue/wooden.jpg",
      },
      {
        id: "vinyl",
        name: "Vinyl",
        bestFor: "Badminton, gyms, multi-purpose halls",
        setting: "Indoor",
        life: "6–8 years", // TODO(content)
        maintenance: "Low (damp mop)",
        price: "₹135–240 / sq ft", // TODO(content)
        image: "/images/catalogue/badminton.jpg",
      },
      {
        id: "flex-tiles",
        name: "Flex tiles",
        bestFor: "Rooftops, societies, quick upgrades",
        setting: "Outdoor & indoor",
        life: "8–10 years", // TODO(content)
        maintenance: "Very low",
        price: "₹115–185 / sq ft", // TODO(content)
        image: "/images/catalogue/tennis.jpg",
      },
    ],
    colourPicker: {
      title: "Court colour picker",
      subtitle: "Preview acrylic / PU court and surround colour pairings.",
      disclaimer: "Screen colours are approximate.",
      courtSwatches: [
        { name: "GoPlay Blue", hex: "#0033B8" },
        { name: "Turf Green", hex: "#1B9800" },
        { name: "Sky Cyan", hex: "#00A9E0" },
        { name: "Track Red", hex: "#E6222E" },
      ],
      surroundSwatches: [
        { name: "Ink Slate", hex: "#142438" },
        { name: "Clay Red", hex: "#B83A2D" },
        { name: "Forest Green", hex: "#1E5631" },
        { name: "Cool Grey", hex: "#64748B" },
      ],
    },
  },
} as const;

export const trustItems = [
  { icon: "receipt", title: "GST billing", text: "Clear, itemised invoices" },
  { icon: "map-pin", title: "Pan-India installation", text: "Our own crews, any city" },
  { icon: "shield-check", title: "Certified materials", text: "Tested turf, PU and EPDM" },
  { icon: "wrench", title: "Care after handover", text: "Maintenance and repair plans" },
] as const;

export type ProjectPin = {
  id: string;
  name: string;
  city: string;
  sport: string;
  lng: number;
  lat: number;
};

export const acrossIndia = {
  eyebrow: "GoPlay across India",
  title: "Grounds built across the country.",
  sub: "From school fields to society rooftops, our crews have built in every corner of India.",
  sqft: {
    value: 250000, // TODO(content)
    suffix: "+",
    labelBefore: "sq ft of sports surfaces ",
    labelPill: "installed",
  },
  projects: {
    value: 150, // TODO(content)
    suffix: "+",
    label: "projects delivered",
    monthly: [4, 6, 5, 8, 7, 9, 11, 10, 12, 14, 13, 16], // TODO(content) last 12 months
  },
  cities: {
    value: 40, // TODO(content)
    suffix: "+",
    label: "cities",
    list: [
      "Delhi",
      "Jaipur",
      "Mumbai",
      "Pune",
      "Bengaluru",
      "Hyderabad",
      "Ahmedabad",
      "Lucknow",
    ], // TODO(content)
  },
  catalogue: {
    products: 26,
    services: 19,
    label: "One team from design to handover.",
    ctaLabel: "Explore products",
    ctaHref: routes.public.products,
  },
  years: {
    value: 10, // TODO(content)
    suffix: "+",
    label: "years of experience",
    milestones: [
      { year: "2015", label: "First ground" }, // TODO(content)
      { year: "2019", label: "Own install crews" }, // TODO(content)
      { year: "Today", label: "Pan-India" },
    ],
  },
  // Placeholder sample pins [lng, lat] across India. Replace with real projects. TODO(content)
  pins: [
    { id: "p1", name: "Community football turf", city: "New Delhi", sport: "Football", lng: 77.21, lat: 28.61 },
    { id: "p2", name: "Society box cricket", city: "Gurugram", sport: "Cricket", lng: 77.03, lat: 28.46 },
    { id: "p3", name: "Campus basketball court", city: "Noida", sport: "Basketball", lng: 77.39, lat: 28.54 },
    { id: "p4", name: "School multi-sport court", city: "Ghaziabad", sport: "Multi-sport", lng: 77.45, lat: 28.67 },
    { id: "p5", name: "Academy cricket nets", city: "Faridabad", sport: "Cricket", lng: 77.32, lat: 28.41 },
    { id: "p6", name: "Rooftop futsal turf", city: "New Delhi", sport: "Football", lng: 77.12, lat: 28.56 },
    { id: "p7", name: "Park EPDM playground", city: "New Delhi", sport: "Playground", lng: 77.28, lat: 28.65 },
    { id: "p8", name: "Indoor badminton hall", city: "Gurugram", sport: "Badminton", lng: 77.09, lat: 28.49 },
    { id: "p9", name: "Society tennis court", city: "Noida", sport: "Tennis", lng: 77.34, lat: 28.59 },
    { id: "p10", name: "Athletics sprint lane", city: "New Delhi", sport: "Athletics", lng: 77.17, lat: 28.68 },
    { id: "p11", name: "School football turf", city: "Jaipur", sport: "Football", lng: 75.79, lat: 26.91 },
    { id: "p12", name: "Club tennis court", city: "Chandigarh", sport: "Tennis", lng: 76.78, lat: 30.73 },
    { id: "p13", name: "Campus running track", city: "Lucknow", sport: "Athletics", lng: 80.95, lat: 26.85 },
    { id: "p14", name: "Resort pickleball courts", city: "Udaipur", sport: "Pickleball", lng: 73.71, lat: 24.59 },
    { id: "p15", name: "Academy box cricket", city: "Indore", sport: "Cricket", lng: 75.86, lat: 22.72 },
    { id: "p16", name: "Society multi-sport court", city: "Ahmedabad", sport: "Multi-sport", lng: 72.57, lat: 23.02 },
    { id: "p17", name: "School playground zone", city: "Mumbai", sport: "Playground", lng: 72.88, lat: 19.08 },
    { id: "p18", name: "Acrylic basketball court", city: "Pune", sport: "Basketball", lng: 73.86, lat: 18.52 },
    { id: "p19", name: "Indoor badminton courts", city: "Hyderabad", sport: "Badminton", lng: 78.49, lat: 17.39 },
    { id: "p20", name: "Turf training arena", city: "Bengaluru", sport: "Football", lng: 77.59, lat: 12.97 },
    { id: "p21", name: "Coastal tennis court", city: "Chennai", sport: "Tennis", lng: 80.27, lat: 13.08 },
    { id: "p22", name: "Club cricket turf", city: "Kolkata", sport: "Cricket", lng: 88.36, lat: 22.57 },
    { id: "p23", name: "Public open gym park", city: "Guwahati", sport: "Open gym", lng: 91.74, lat: 26.14 },
  ] satisfies ProjectPin[],
  ctaLabel: "See all projects",
  ctaHref: routes.public.projects,
} as const;

export const whyGoplay = {
  eyebrow: "Why GoPlay",
  chip: { number: "03", label: "Why GoPlay" },
  title: {
    line1: "One team, your whole ground.",
    rolling: ["Designed.", "Supplied.", "Built.", "Cared for."],
    ariaLabel:
      "One team for your whole ground: designed, supplied, built and cared for.",
  },
  sub: "We plan, supply, build and look after your ground ourselves, so one team answers for the result. No hand-offs, no blame game.",
  note: "Free across India", // TODO(content): confirm free site visit cities
  cta: { label: "Book a free site visit", href: "/contact?type=site-visit" },
  teamPhoto: "/images/home/football-after.jpg", // TODO(content): replace with real GoPlay team photo
  steps: [
    {
      title: "Site visit",
      text: "We measure the area, check soil, slope and drainage.",
    },
    {
      title: "Design",
      text: "Layout drawing, surface and colour choice, a clear quote.",
    },
    {
      title: "Supply",
      text: "Tested materials delivered to your site.",
    },
    {
      title: "Build",
      text: "Our crews lay the base, install and mark the lines.",
    },
    {
      title: "Care",
      text: "Handover file, training and maintenance visits.",
    },
  ],
  manager: "One project manager talks to you, start to finish.", // TODO(content): confirm with GoPlay
  lighting: {
    eyebrow: "Sports lighting",
    title: "Play on after sunset",
    text: "LED floodlights planned for even light across the court, with no dark corners.",
    // TODO(content): replace with real floodlit GoPlay project photo pair when ready
    imageOff: "/images/home/goplay-court-after.jpg",
    imageLit: "/images/home/goplay-court-after.jpg",
  },
  certificates: {
    title: "Material test certificates",
    text: "For turf, PU, acrylic and EPDM. Ask to see them before you sign.",
    sheets: ["Turf", "PU / Acrylic", "EPDM"], // TODO(content): only real certificates
    href: "/certificates",
  },
  handover: {
    eyebrow: "Handover file",
    chip: "5 of 5 checks",
    title: "Every ground is checked before handover",
    checks: [
      "Site level and slope survey",
      "Drainage test before surfacing",
      "Pile height and infill depth",
      "Line marking to playing size",
      "Care guide and warranty card",
    ], // TODO(content): confirm the real checklist
    stamp: "HANDED OVER",
  },
} as const;

export type SportPlanKind =
  | "football"
  | "cricket"
  | "basketball"
  | "tennis"
  | "multi"
  | "track"
  | "playground"
  | "gym";

// TODO(content): confirm sports list, surfaces offered per sport, sizes, and replace photos with real GoPlay projects.
export const sports = [
  {
    slug: "football",
    name: "Football",
    icon: "football",
    photo: "/images/home/football-after.jpg",
    line: "Artificial turf pitches for schools, societies and academies, from 5-a-side to full size.",
    surfaces: [
      ["Artificial turf", "#1B9800"],
      ["Hybrid grass", "#4E8F2B"],
      ["Shock pad base", "#3A5B74"],
    ],
    sizes: ["5-a-side · about 40 × 20 m", "7-a-side · about 60 × 40 m", "Full size"],
    plan: "football" as SportPlanKind,
    planLabel: "Pitch plan",
    cta: "Plan my football ground",
  },
  {
    slug: "cricket",
    name: "Cricket",
    icon: "cricket",
    photo: "/images/home/cricket-after.jpg",
    line: "Box cricket arenas, practice nets and turf pitches that play true in every season.",
    surfaces: [
      ["Cricket turf", "#1B9800"],
      ["Non-turf pitch mat", "#6E8B3D"],
      ["Net enclosure", "#142438"],
    ],
    sizes: ["Practice net lane", "Box cricket arena", "Full pitch"],
    plan: "cricket" as SportPlanKind,
    planLabel: "Box arena plan",
    cta: "Plan my cricket ground",
  },
  {
    slug: "basketball",
    name: "Basketball",
    icon: "basketball",
    photo: "/images/home/basketball-after.jpg",
    line: "Cushioned courts with sharp lines, built for school games and club play.",
    surfaces: [
      ["PU / acrylic", "#0033B8"],
      ["Interlocking tiles", "#E8742A"],
      ["Wooden (indoor)", "#B07A44"],
    ],
    sizes: ["Half court", "Full court · 28 × 15 m", "With 3×3 lines"],
    plan: "basketball" as SportPlanKind,
    planLabel: "Court plan",
    cta: "Plan my basketball court",
  },
  {
    slug: "tennis",
    name: "Tennis",
    icon: "tennis",
    photo: "/images/home/goplay-court-after.jpg",
    line: "Hard courts and artificial grass courts with even bounce and fast drainage.",
    surfaces: [
      ["Acrylic hard court", "#0033B8"],
      ["Artificial grass", "#1B9800"],
      ["Cushioned acrylic", "#2E7D8C"],
    ],
    sizes: ["Singles", "Doubles · 23.77 × 10.97 m", "Twin courts"],
    plan: "tennis" as SportPlanKind,
    planLabel: "Court plan",
    cta: "Plan my tennis court",
  },
  {
    slug: "multi-sport",
    name: "Multi-sport",
    icon: "multi",
    photo: "/images/menu-courts.jpg",
    line: "One court, many games: football, basketball and more, marked in clear colours.",
    surfaces: [
      ["PU / acrylic", "#7B4FD1"],
      ["Interlocking tiles", "#E8742A"],
      ["Artificial turf", "#1B9800"],
    ],
    sizes: ["Society half court", "School multi-court", "Custom size"],
    plan: "multi" as SportPlanKind,
    planLabel: "Multi-court plan",
    cta: "Plan my multi-sport court",
  },
  {
    slug: "athletics",
    name: "Athletics",
    icon: "track",
    photo: "/images/catalogue/athletics.jpg",
    line: "Synthetic running tracks with lane marking, for schools, stadiums and campuses.",
    surfaces: [
      ["PU synthetic track", "#C4422F"],
      ["EPDM track", "#B5543C"],
      ["Sandwich system", "#7A3B2E"],
    ],
    sizes: ["Jogging track", "200 m track", "400 m · 8 lanes"],
    plan: "track" as SportPlanKind,
    planLabel: "Track plan",
    cta: "Plan my running track",
  },
  {
    slug: "playground",
    name: "Playground",
    icon: "slide",
    photo: "/images/catalogue/playground.jpg",
    line: "Safe, colourful play areas with soft flooring under every swing and slide.",
    surfaces: [
      ["EPDM rubber flooring", "#E6222E"],
      ["Artificial grass", "#1B9800"],
      ["Rubber tiles", "#FFCC0D"],
    ],
    sizes: ["Tot lot", "School play area", "Park playground"],
    plan: "playground" as SportPlanKind,
    planLabel: "Play area plan",
    cta: "Plan my play area",
  },
  {
    slug: "outdoor-gym",
    name: "Outdoor gym",
    icon: "gym",
    photo: "/images/catalogue/tennis.jpg",
    line: "Weather-proof outdoor fitness stations on rubber flooring, for parks and societies.",
    surfaces: [
      ["Rubber tiles", "#142438"],
      ["EPDM flooring", "#3A5B74"],
      ["Artificial grass", "#1B9800"],
    ],
    sizes: ["6 stations", "10 stations", "Custom layout"],
    plan: "gym" as SportPlanKind,
    planLabel: "Station plan",
    cta: "Plan my outdoor gym",
  },
] as const;

export const productGroups = [
  { id: "sports", name: "Sports", color: "#1B9800", tint: "#E8F5E3" },
  { id: "play", name: "Play and spaces", color: "#E6222E", tint: "#FDE9EA" },
  { id: "training", name: "Training", color: "#0033B8", tint: "#EEF3FF" },
  { id: "flooring", name: "Flooring", color: "#8A5A2B", tint: "#F6EEE4" },
  { id: "merchandise", name: "Merchandise", color: "#B58500", tint: "#FFF6D6" },
] as const;

export type ProductGroupId = (typeof productGroups)[number]["id"];

export type LineupProduct = {
  slug: string;
  name: string;
  group: ProductGroupId;
  spec: string;
  icon: string;
  photo: string | null;
};

// 26 products across 5 groups. Matching real photos first inside "All".
// TODO(content): confirm each spec line with GoPlay and replace null entries with real product photos.
export const productsLineup: readonly LineupProduct[] = [
  { slug: "cricket", name: "Cricket", group: "sports", spec: "Turf pitches, mats and practice nets", icon: "cricket", photo: "/images/home/cricket-after.jpg" },
  { slug: "football", name: "Football", group: "sports", spec: "Turf, goals and nets", icon: "football", photo: "/images/home/football-after.jpg" },
  { slug: "basketball", name: "Basketball", group: "sports", spec: "Poles, boards and rings", icon: "basketball", photo: "/images/home/basketball-after.jpg" },
  { slug: "tennis", name: "Tennis", group: "sports", spec: "Posts, nets and court kit", icon: "tennis", photo: "/images/home/goplay-court-after.jpg" },
  { slug: "multi-sports", name: "Multi Sports", group: "sports", spec: "Combined goal-and-hoop units", icon: "multi", photo: "/images/menu-courts.jpg" },
  { slug: "athletics", name: "Athletics", group: "sports", spec: "Hurdles, blocks and jump kit", icon: "track", photo: "/images/catalogue/athletics.jpg" },
  { slug: "kids-play", name: "Kid's Play", group: "sports", spec: "Mini goals and play kits", icon: "kid", photo: "/images/catalogue/playground.jpg" },
  { slug: "badminton", name: "Badminton", group: "sports", spec: "Court mats, posts and nets", icon: "shuttle", photo: "/images/home/badminton-after.jpg" },
  { slug: "swings", name: "Swings", group: "play", spec: "Swings, slides and seesaws", icon: "swing", photo: "/images/menu-playground.jpg" },
  { slug: "wooden", name: "Wooden", group: "flooring", spec: "Indoor wooden courts", icon: "wood", photo: "/images/catalogue/wooden.jpg" },
  { slug: "hockey", name: "Hockey", group: "sports", spec: "Goals and turf kit", icon: "hockey", photo: null },
  { slug: "volleyball", name: "Volleyball", group: "sports", spec: "Posts, nets and antennas", icon: "volley", photo: null },
  { slug: "golf", name: "Golf", group: "sports", spec: "Putting greens and practice nets", icon: "golf", photo: null },
  { slug: "skating", name: "Skating", group: "sports", spec: "Rink flooring and barriers", icon: "skate", photo: null },
  { slug: "kabaddi", name: "Kabaddi", group: "sports", spec: "Kabaddi mats", icon: "kabaddi", photo: null },
  { slug: "boxing", name: "Boxing", group: "sports", spec: "Rings, bags and mats", icon: "boxing", photo: null },
  { slug: "gym-mat", name: "Gym Mat", group: "sports", spec: "Rubber gym flooring", icon: "mat", photo: null },
  { slug: "wrestling", name: "Wrestling", group: "sports", spec: "Wrestling mats", icon: "wrestle", photo: null },
  { slug: "furniture", name: "Furniture", group: "play", spec: "Benches, dugouts and seating", icon: "bench", photo: null },
  { slug: "soft-playing-area", name: "Soft playing area", group: "play", spec: "Indoor soft play sets", icon: "soft", photo: null },
  { slug: "bowling-machine", name: "Bowling machine", group: "training", spec: "Cricket bowling machines", icon: "machine", photo: null },
  { slug: "net-cage", name: "Net cage", group: "training", spec: "Batting and practice cages", icon: "cage", photo: null },
  { slug: "nets-and-pole", name: "Nets and pole", group: "training", spec: "Boundary nets and poles", icon: "pole", photo: null },
  { slug: "vinyl-synthetic", name: "Vinyl / Synthetic", group: "flooring", spec: "Indoor sports flooring", icon: "vinyl", photo: null },
  { slug: "t-shirts", name: "T-shirts", group: "merchandise", spec: "Custom team T-shirts", icon: "shirt", photo: null },
  { slug: "trophies", name: "Trophies", group: "merchandise", spec: "Trophies and medals", icon: "trophy", photo: null },
];

export type GroundSurfaceKey = "turf" | "court" | "track";

export type GroundLayer = {
  name: string;
  text: string;
  check: string;
};

export type GroundSystem = {
  label: string;
  shortLabel: string;
  forText: string;
  layers: readonly GroundLayer[];
};

// TODO(content): confirm each standard stack, wording and check with GoPlay before launch.
export const groundSystems: Record<GroundSurfaceKey, GroundSystem> = {
  turf: {
    label: "Turf ground",
    shortLabel: "Turf",
    forText: "Football · cricket · multi-sport",
    layers: [
      {
        name: "Site prep and levelling",
        text: "Soft soil out, ground compacted and graded to a gentle slope.",
        check: "Level and slope across the whole area.",
      },
      {
        name: "Drainage",
        text: "Geotextile sheet and perforated pipes carry water away.",
        check: "Water flows to the outlets.",
      },
      {
        name: "Stone base",
        text: "Crushed stone, rolled and compacted into a firm, free-draining base.",
        check: "Firmness and flatness.",
      },
      {
        name: "Shock pad",
        text: "A rubber pad under the turf softens falls and protects joints.",
        check: "Pads butted tight, no gaps.",
      },
      {
        name: "Turf carpet",
        text: "Turf rolls laid, joined and glued along every seam.",
        check: "Seams straight and flat.",
      },
      {
        name: "Infill",
        text: "Sand for weight and rubber granules for bounce, brushed into the fibres.",
        check: "Even infill depth everywhere.",
      },
      {
        name: "Lines and handover",
        text: "Playing lines inlaid, final brush and test, then it is yours.",
        check: "Final walk-through with you.",
      },
    ],
  },
  court: {
    label: "Acrylic court",
    shortLabel: "Court",
    forText: "Basketball · tennis · pickleball",
    layers: [
      {
        name: "Stone sub-base",
        text: "Compacted stone base, sloped so rain runs off.",
        check: "Compaction and slope.",
      },
      {
        name: "Concrete or asphalt base",
        text: "A smooth, crack-free slab that the whole system sits on.",
        check: "Flatness with a straight-edge.",
      },
      {
        name: "Primer",
        text: "Bonds the coating system to the base.",
        check: "Full, even coverage.",
      },
      {
        name: "Resurfacer",
        text: "Fills small pores and gives an even texture.",
        check: "No low spots or ponding.",
      },
      {
        name: "Cushion coats",
        text: "Rubber-filled acrylic layers add comfort underfoot.",
        check: "Each coat dry before the next.",
      },
      {
        name: "Colour coat and lines",
        text: "Tough, UV-stable colour coats, then sharp playing lines.",
        check: "Colour, texture and line width.",
      },
    ],
  },
  track: {
    label: "Running track",
    shortLabel: "Track",
    forText: "Schools · stadiums · campuses",
    layers: [
      {
        name: "Sub-base and drainage",
        text: "Compacted stone with drains along the inside edge.",
        check: "Levels and falls.",
      },
      {
        name: "Asphalt base",
        text: "Laid to exact levels so every lane runs true.",
        check: "Surface tolerance.",
      },
      {
        name: "Rubber base mat",
        text: "SBR granules bound with PU give the track its spring.",
        check: "Thickness across all lanes.",
      },
      {
        name: "PU seal",
        text: "Seals the mat so the top layer sits evenly.",
        check: "No pinholes.",
      },
      {
        name: "PU and EPDM top",
        text: "Coloured, spike-resistant running surface.",
        check: "Colour and texture.",
      },
      {
        name: "Lane marking",
        text: "Lanes and start lines marked to plan.",
        check: "Lane widths and lines.",
      },
    ],
  },
};

export const groundBuildMeta = {
  eyebrow: "06 · How a ground is built",
  titleLine1: "What goes under",
  titleLine2: "a great ground.",
  dimensionLabel: "the part you never see",
  sub: "Most of the work is below the surface. Pick a surface and watch it build, layer by layer.",
} as const;

export type HomeServiceItem = {
  name: string;
  slug: string;
};

export type HomeServiceGroup = {
  id: "surfaces" | "play" | "courts" | "fitness" | "furniture";
  number: string;
  name: string;
  short: string;
  accent: string;
  photo: string | null;
  line: string;
  bestFor: readonly string[];
  items: readonly HomeServiceItem[];
};

// TODO(content): confirm "Best for" chips, one-line descriptions, and replace/add real photos for every group (especially Fitness and Furniture).
export const serviceGroupsHome: readonly HomeServiceGroup[] = [
  {
    id: "surfaces",
    number: "01",
    name: "Sports surfaces and flooring",
    short: "Surfaces",
    accent: "#5BC94A",
    photo: "/images/catalogue/football.jpg",
    line: "Turf, PU, acrylic, rubber, wooden and vinyl floors for every sport.",
    bestFor: ["Schools", "Academies", "Stadiums"],
    items: [
      { name: "Artificial turf", slug: "artificial-turf" },
      { name: "PU and acrylic flooring", slug: "pu-and-acrylic" },
      { name: "EPDM and rubber flooring", slug: "epdm-and-rubber" },
      { name: "Wooden flooring", slug: "wooden-flooring" },
      { name: "Vinyl and synthetic", slug: "vinyl-and-synthetic" },
      { name: "Flex Life tiles", slug: "flex-life-tiles" },
      { name: "Mats", slug: "mats" },
    ],
  },
  {
    id: "play",
    number: "02",
    name: "Play equipment",
    short: "Play",
    accent: "#FF6B73",
    photo: "/images/menu-playground.jpg",
    line: "Safe, colourful play for parks, schools, societies and indoor zones.",
    bestFor: ["Parks", "Schools", "Societies"],
    items: [
      { name: "Outdoor playground equipment", slug: "outdoor-playground" },
      { name: "HDPE play systems", slug: "hdpe-play-systems" },
      { name: "Slides, swings and seesaws", slug: "slides-swings-seesaws" },
      { name: "Indoor soft play", slug: "indoor-soft-play" },
    ],
  },
  {
    id: "courts",
    number: "03",
    name: "Courts, grounds and training",
    short: "Courts",
    accent: "#00A9E0",
    photo: "/images/menu-courts.jpg",
    line: "Complete courts, grounds and tracks, plus the kit to train on them.",
    bestFor: ["Academies", "Clubs", "Campuses"],
    items: [
      { name: "Court systems", slug: "court-systems" },
      { name: "Grounds and tracks", slug: "grounds-and-tracks" },
      { name: "Bowling machines", slug: "bowling-machines" },
      { name: "Nets, cages and poles", slug: "nets-cages-poles" },
    ],
  },
  {
    id: "fitness",
    number: "04",
    name: "Fitness",
    short: "Fitness",
    accent: "#FFCC0D",
    photo: null, // TODO(content): add real outdoor gym equipment photo
    line: "Weather-proof outdoor gyms for parks, societies and campuses.",
    bestFor: ["Parks", "Societies", "Offices"],
    items: [{ name: "Outdoor gym equipment", slug: "outdoor-gym" }],
  },
  {
    id: "furniture",
    number: "05",
    name: "Furniture",
    short: "Furniture",
    accent: "#D9A86C",
    photo: null, // TODO(content): add real school & outdoor furniture photo
    line: "Sturdy furniture for classrooms, campuses and public spaces.",
    bestFor: ["Schools", "Parks", "Campuses"],
    items: [
      { name: "School furniture", slug: "school-furniture" },
      { name: "Outdoor furniture", slug: "outdoor-furniture" },
    ],
  },
];

export const customProjects = {
  title: "Plus: custom design and project development",
  text: "We plan the whole site with you, from the first drawing to handover.",
  cta: { label: "Book a free site visit", href: "/contact?type=site-visit" },
} as const;

export const servicesSectionMeta = {
  number: "07",
  eyebrow: "Services",
  headingAria: "We design, supply, install and care.",
  groupsCount: "05",
  groupsLabel: "service groups",
  totalCount: "19",
  totalLabel: "services, one team",
} as const;

export type SurfaceTextureKey =
  | "turf"
  | "acrylic"
  | "epdm"
  | "wood"
  | "vinyl"
  | "tiles";

export type CompareSurfaceItem = {
  id: SurfaceTextureKey;
  name: string;
  texture: SurfaceTextureKey;
  accent: string;
  href: string;
  best: string;
  where: string;
  feel: 1 | 2 | 3 | 4 | 5;
  upkeep: string;
  weather: string;
  price: 1 | 2 | 3;
};

// feel: 1 Hard · 2 Firm · 3 Medium · 4 Soft · 5 Very soft
// price: 1–3 = ₹ / ₹₹ / ₹₹₹ (relative to each other only, no fixed ₹ amounts or years)
// TODO(content): GoPlay confirms every cell, relative price band order, and supplier colour names/hex values.
export const surfacesCompare: readonly CompareSurfaceItem[] = [
  {
    id: "turf",
    name: "Artificial turf",
    texture: "turf",
    accent: "#2FA21A",
    href: "/services/artificial-turf",
    best: "Football, cricket, multi-sport",
    where: "Outdoor · indoor",
    feel: 4,
    upkeep: "Low: brushing, infill top-up",
    weather: "Drains fast; warm in strong sun",
    price: 2,
  },
  {
    id: "acrylic",
    name: "PU / acrylic",
    texture: "acrylic",
    accent: "#1F4FC4",
    href: "/services/pu-and-acrylic",
    best: "Basketball, tennis, pickleball",
    where: "Outdoor · indoor",
    feel: 2,
    upkeep: "Low: wash, recoat after some years",
    weather: "UV-stable colours; dries quickly",
    price: 1,
  },
  {
    id: "epdm",
    name: "EPDM rubber",
    texture: "epdm",
    accent: "#C4422F",
    href: "/services/epdm-and-rubber",
    best: "Playgrounds, tracks, gyms",
    where: "Outdoor",
    feel: 5,
    upkeep: "Low: sweep and wash",
    weather: "Porous; water drains through",
    price: 2,
  },
  {
    id: "wood",
    name: "Wooden",
    texture: "wood",
    accent: "#C99A62",
    href: "/services/wooden-flooring",
    best: "Badminton, indoor basketball, squash",
    where: "Indoor only",
    feel: 4,
    upkeep: "Medium: polish, keep dry",
    weather: "Needs a covered, dry hall",
    price: 3,
  },
  {
    id: "vinyl",
    name: "Vinyl / synthetic",
    texture: "vinyl",
    accent: "#5E8C6A",
    href: "/services/vinyl-and-synthetic",
    best: "Badminton, table tennis, indoor halls",
    where: "Indoor",
    feel: 3,
    upkeep: "Low: damp mop",
    weather: "Indoor use",
    price: 2,
  },
  {
    id: "tiles",
    name: "Flex tiles",
    texture: "tiles",
    accent: "#E8742A",
    href: "/services/flex-life-tiles",
    best: "Society courts, multi-sport, quick builds",
    where: "Outdoor · indoor",
    feel: 3,
    upkeep: "Low: wash; tiles swap out",
    weather: "Drains through the grid",
    price: 1,
  },
];

export const feelLabels: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: "Hard",
  2: "Firm",
  3: "Medium",
  4: "Soft",
  5: "Very soft",
};

// TODO(content): swap in supplier's actual colour names and hex values.
export const courtColours = {
  area: [
    ["GoPlay Blue", "#0033B8"],
    ["Court green", "#2E7D4F"],
    ["Brick red", "#B23A2E"],
    ["Slate grey", "#5E6A78"],
    ["Royal purple", "#5B3FA6"],
    ["Sky cyan", "#0A9AD0"],
  ] as const,
  surround: [
    ["Green", "#3F8F3A"],
    ["Navy", "#142438"],
    ["Terracotta", "#C0603A"],
    ["Grey", "#8A96A3"],
    ["Sand", "#C9B48A"],
  ] as const,
  lines: [
    ["White", "#FFFFFF"],
    ["Yellow", "#FFCC0D"],
  ] as const,
} as const;

export const compareSectionMeta = {
  number: "08",
  eyebrow: "Compare surfaces",
  headingAria: "Which surface fits your ground?",
  sub: "Pick up to three and see them side by side. Or try colours for your court.",
  footnote:
    "Price band compares surfaces with each other (₹ lower, ₹₹₹ higher). Your quote comes after a free site visit.",
  siteVisitLabel: "Not sure? We will suggest one on site",
  siteVisitHref: "/contact?type=site-visit",
  coloursNote:
    "Screen colours are a guide. We bring real colour samples to the site visit.",
} as const;

export type ProjectSegment = "all" | "schools" | "societies" | "academies" | "public";

export type HomeProjectCard = {
  slug: string;
  title: string;
  city: string;
  segment: Exclude<ProjectSegment, "all">;
  segmentLabel: string;
  surface: string;
  size: string;
  cover: string;
};

export type FeaturedProjectData = {
  badge: string;
  sampleNote: string;
  isRepresentative: boolean;
  title: string;
  city: string;
  before: string;
  after: string;
  altBefore: string;
  altAfter: string;
  facts: readonly { label: string; value: string }[];
  href: string | null;
};

export type ClientLogoItem = {
  id: string;
  name: string;
  logo: string;
};

export const projectFilters: readonly { id: ProjectSegment; label: string }[] = [
  { id: "all", label: "All" },
  { id: "schools", label: "Schools" },
  { id: "societies", label: "Societies" },
  { id: "academies", label: "Academies" },
  { id: "public", label: "Public spaces" },
];

// TODO(content): replace with a real GoPlay before/after pair taken from the exact same spot, remove sampleNote, set isRepresentative: false, and add the real case study href.
export const featuredProject: FeaturedProjectData = {
  badge: "Featured project",
  sampleNote: "Sample · representative image",
  isRepresentative: true,
  title: "School football ground",
  city: "Jaipur, Rajasthan",
  before: "/images/home/football-before.jpg",
  after: "/images/home/football-after.jpg",
  altBefore: "Empty dusty plot before turf installation (representative image)",
  altAfter: "Finished green artificial turf football ground (representative image)",
  facts: [
    { label: "Area", value: "18,000 sq ft" }, // TODO(content)
    { label: "Surface", value: "Turf 50 mm" }, // TODO(content)
    { label: "Built in", value: "6 weeks" }, // TODO(content)
  ],
  href: null,
};

// Typed local dev fallback until GET /projects?featured=true&limit=8&fields=card is wired.
// TODO(content): replace with real GoPlay project records and real project photos.
export const homeProjectsFallback: readonly HomeProjectCard[] = [
  {
    slug: "sample-school-football-turf",
    title: "School football turf",
    city: "Jaipur",
    segment: "schools",
    segmentLabel: "Schools",
    surface: "Artificial turf",
    size: "18,000 sq ft",
    cover: "/images/home/football-after.jpg",
  },
  {
    slug: "sample-society-basketball-court",
    title: "Society basketball court",
    city: "Gurugram",
    segment: "societies",
    segmentLabel: "Societies",
    surface: "PU / acrylic",
    size: "4,200 sq ft",
    cover: "/images/home/basketball-after.jpg",
  },
  {
    slug: "sample-academy-tennis-courts",
    title: "Academy tennis courts",
    city: "Pune",
    segment: "academies",
    segmentLabel: "Academies",
    surface: "Acrylic hard court",
    size: "2 courts",
    cover: "/images/home/goplay-court-after.jpg",
  },
  {
    slug: "sample-park-playground",
    title: "Community kids playground",
    city: "Ahmedabad",
    segment: "public",
    segmentLabel: "Public spaces",
    surface: "EPDM rubber",
    size: "3,400 sq ft",
    cover: "/images/catalogue/playground.jpg",
  },
  {
    slug: "sample-school-running-track",
    title: "Campus running track",
    city: "Lucknow",
    segment: "schools",
    segmentLabel: "Schools",
    surface: "PU synthetic track",
    size: "200 m track",
    cover: "/images/catalogue/athletics.jpg",
  },
  {
    slug: "sample-society-box-cricket",
    title: "Society box cricket arena",
    city: "Noida",
    segment: "societies",
    segmentLabel: "Societies",
    surface: "Cricket turf",
    size: "6,000 sq ft",
    cover: "/images/home/cricket-after.jpg",
  },
];

// TODO(content): add at least 8 real client logos (single-colour SVG with permission) before the wall renders.
export const clientLogos: readonly ClientLogoItem[] = [];

export const projectsSectionMeta = {
  number: "09",
  eyebrow: "Projects",
  headingAria: "Real grounds. Real places.",
  line1: "Real grounds.",
  line2: "Real places.",
  sub: "Schools, societies, academies and parks across India. Drag the slider to see a ground before and after we built it.",
  summaryCount: "150+", // TODO(content): confirm real completed count
  summaryLabel: "grounds handed over across India",
  summaryCta: "See all projects",
  summaryHref: "/projects",
  clientsTitle: "Trusted by schools, societies and academies",
  clientsCta: "All clients",
  clientsHref: "/projects#clients",
} as const;

export type OwnerIconKey = "school" | "medal" | "building" | "city" | "home";

export type OwnerSegmentItem = {
  slug: string;
  industryAnchor: string;
  segmentParam: string;
  number: string;
  name: string;
  word: string;
  icon: OwnerIconKey;
  color: string;
  lightText: boolean;
  photo: string;
  line: string;
  needs: readonly string[];
  builds: readonly string[];
  cta: string;
};

// TODO(content): GoPlay confirms "needs" and "popular builds" for each owner, and replaces representative photos with real project photos per owner type.
export const ownerSegments: readonly OwnerSegmentItem[] = [
  {
    slug: "schools",
    industryAnchor: "schools",
    segmentParam: "schools",
    number: "01",
    name: "Schools and colleges",
    word: "schools",
    icon: "school",
    color: "#0033B8",
    lightText: true,
    photo: "/images/home/football-after.jpg",
    line: "Safe, tough grounds that take a whole school day, every day.",
    needs: [
      "Safe surfaces for daily use",
      "Many sports in limited space",
      "Build in phases to fit the budget",
    ],
    builds: ["Multi-sport court", "Football turf", "Playground", "Running track"],
    cta: "Plan for my school",
  },
  {
    slug: "academies",
    industryAnchor: "academies",
    segmentParam: "academies",
    number: "02",
    name: "Academies and clubs",
    word: "academies",
    icon: "medal",
    color: "#1B9800",
    lightText: true,
    photo: "/images/home/goplay-court-after.jpg",
    line: "Pro-grade play for coaching, matches and evening batches.",
    needs: [
      "True bounce and pace",
      "Quick work between seasons",
      "Floodlights for evening batches",
    ],
    builds: ["Cricket nets", "Tennis courts", "Football turf", "Bowling machines"],
    cta: "Plan for my academy",
  },
  {
    slug: "societies",
    industryAnchor: "societies",
    segmentParam: "societies",
    number: "03",
    name: "Societies and hotels",
    word: "societies",
    icon: "building",
    color: "#00A9E0",
    lightText: false, // Ink text on Cyan for WCAG AA contrast
    photo: "/images/home/basketball-after.jpg",
    line: "Compact courts and play areas that residents and guests love.",
    needs: [
      "Courts that fit small plots",
      "Low noise and low upkeep",
      "Looks good from every balcony",
    ],
    builds: ["Box cricket", "Half court", "Outdoor gym", "Kids' play area"],
    cta: "Plan for my society",
  },
  {
    slug: "public",
    industryAnchor: "municipal",
    segmentParam: "public",
    number: "04",
    name: "Municipal and public",
    word: "public",
    icon: "city",
    color: "#E6222E",
    lightText: true,
    photo: "/images/menu-playground.jpg",
    line: "Parks, tracks and open gyms built for heavy daily use.",
    needs: [
      "Built for heavy footfall",
      "Weather-proof kit",
      "Clear plans and documents",
    ],
    builds: ["Parks and playgrounds", "Jogging tracks", "Open gyms", "Stadium tracks"],
    cta: "Plan a public project",
  },
  {
    slug: "homes",
    industryAnchor: "homes",
    segmentParam: "homes",
    number: "05",
    name: "Homes and corporate",
    word: "homes",
    icon: "home",
    color: "#FFCC0D",
    lightText: false, // Ink text on Sun Yellow for WCAG AA contrast
    photo: "/images/home/cricket-after.jpg",
    line: "Rooftop courts, backyard pitches and office fitness zones.",
    needs: [
      "Rooftop and backyard sizes",
      "Custom colours and logos",
      "Neat, quick installation",
    ],
    builds: ["Rooftop box cricket", "Pickleball court", "Putting green", "Office gym"],
    cta: "Plan for my space",
  },
];

export const ownerSectionMeta = {
  eyebrow: "10 · Who we build for",
  sub: "Every owner needs something different. Pick yours to see what you need and what we usually build.",
} as const;

export type TestimonialSegment =
  | "schools"
  | "academies"
  | "societies"
  | "public"
  | "homes";

export type TestimonialItem = {
  id: string;
  quote: string;
  name: string;
  role: string;
  organisation: string;
  city: string;
  segment: TestimonialSegment;
  projectSlug?: string | null;
  projectLabel: string;
  avatar?: string | null;
  videoUrl?: string | null;
  videoPoster?: string | null;
  videoLabel?: string | null;
  captionsUrl?: string | null;
  isPlaceholder?: boolean;
};

// Honesty rule: keep empty until GoPlay provides at least 3 real, written-permission approved quotes from GET /testimonials?approved=true&limit=6.
// In production, the Testimonials section hides itself completely when fewer than 3 approved items exist.
// TODO(content): wire real approved records from FastAPI GET /testimonials?approved=true&limit=6.
export const approvedTestimonials: readonly TestimonialItem[] = [];

// Local dev preview ONLY (never rendered in production builds).
// Matches the canvas layout boards with explicit "PLACEHOLDER" badges until real quotes arrive.
export const devPlaceholderTestimonials: readonly TestimonialItem[] = [
  {
    id: "ph-1",
    quote:
      "A short quote from the school goes here: how students use the new football ground every day.",
    name: "Client name",
    role: "Principal",
    organisation: "School name",
    city: "City",
    segment: "schools",
    projectSlug: null,
    projectLabel: "School · Football turf",
    videoPoster: "/images/home/football-after.jpg",
    videoLabel: "School principal · video",
    isPlaceholder: true,
  },
  {
    id: "ph-2",
    quote:
      "A short quote from the society goes here: how residents use the new court in the mornings and evenings.",
    name: "Client name",
    role: "Secretary",
    organisation: "Society name",
    city: "City",
    segment: "societies",
    projectSlug: null,
    projectLabel: "Society · Box cricket court",
    videoPoster: "/images/home/goplay-court-after.jpg",
    videoLabel: "Academy coach · video",
    isPlaceholder: true,
  },
  {
    id: "ph-3",
    quote:
      "A short quote from the academy goes here: how the court surface plays during daily coaching batches.",
    name: "Client name",
    role: "Coach",
    organisation: "Academy name",
    city: "City",
    segment: "academies",
    projectSlug: null,
    projectLabel: "Academy · Tennis courts",
    videoPoster: "/images/home/basketball-after.jpg",
    videoLabel: "Society residents · video",
    isPlaceholder: true,
  },
  {
    id: "ph-4",
    quote:
      "A short quote from the public body goes here: how the park or track is holding up with daily use.",
    name: "Client name",
    role: "Engineer",
    organisation: "Department",
    city: "City",
    segment: "public",
    projectSlug: null,
    projectLabel: "Public · Jogging track",
    isPlaceholder: true,
  },
];

export const testimonialsMeta = {
  number: "11",
  eyebrow: "Testimonials",
  line1: "In their",
  line2: "own words.",
  sub: "Principals, coaches and residents on what changed after their ground was built.",
  googleTitle: "Read our Google reviews",
  googleSub: "Live from our Google Business Profile",
  // TODO(content): set to GoPlay's real Google Business Profile reviews URL. Hidden while null.
  googleReviewsUrl: null as string | null,
} as const;

export type ProcessStepItem = {
  name: string;
  tag?: string;
  text: string;
  get: string;
};

// TODO(content): GoPlay confirms each step wording, whether the site visit is free everywhere, and what the handover file contains.
// No durations or timeline promises here.
export const processSteps: readonly ProcessStepItem[] = [
  {
    name: "Site visit",
    tag: "Free",
    text: "We visit, measure the area, check soil, slope and drainage, and listen to what you need.",
    get: "Site notes and photos",
  },
  {
    name: "Design",
    text: "A layout drawing with sizes, surface and colours, made for your plot and budget.",
    get: "Layout drawing",
  },
  {
    name: "Quote",
    text: "A clear, itemised quote with GST, so you know exactly what you pay for.",
    get: "Itemised GST quote",
  },
  {
    name: "Build",
    text: "Our crews prepare the base and install the surface, with updates as work moves.",
    get: "Progress updates",
  },
  {
    name: "Handover",
    text: "We test, walk the ground with you and hand over the care guide and warranty card.",
    get: "Handover file",
  },
  {
    name: "Care",
    text: "Maintenance visits, repairs and re-topping to keep it playing like new.",
    get: "Care plan options",
  },
];

export const processSectionMeta = {
  pill: "12 · 6 steps",
  eyebrow: "How it works",
  line1: "From first call",
  line2: "to first match.",
  sub: "One team passes your project from step to step. Click a step, or press play and watch the ball.",
  footerNote: "Step 1 is free: we come to your site, measure and advise.",
  ctaLabel: "Book a free site visit",
  ctaHref: "/contact?type=site-visit",
} as const;

export const shopTeaserMeta = {
  number: "13",
  eyebrow: "GoPlay shop",
  line1: "Gear up",
  line2: "your team.",
  bulkEyebrow: "Bulk orders",
  bulkTitle: "25+ pieces with your logo",
  bulkText:
    "Team kits, sports day medals and event trophies, printed and packed for you.",
  bulkCta: "Get a bulk quote",
  bulkHref: "/contact?type=bulk-merch",
  shopCta: "Visit the shop",
  shopHref: "/shop",
} as const;

// Sample dev preview products ONLY (never rendered in production builds).
// Prices are integers in paise. Real prices, MRPs, photos and products come from GET /shop/products.
// TODO(content): GoPlay picks the 12 featured products, writes one-line specs, confirms bulk min (25), and provides real front/back photos.
export const devSampleShopProducts = {
  "t-shirts": [
    {
      slug: "dry-fit-team-jersey",
      category: "t-shirts",
      name: "Dry-fit team jersey",
      spec: "Breathable dry-fit fabric",
      tag: "Custom print",
      price: 54900,
      mrp: 79900,
      colours: ["#0033B8", "#E6222E", "#1B9800", "#142438"],
      tint: "#E8F0FF",
      images: { front: "/images/catalogue/tshirt.svg", back: "/images/catalogue/tshirt-red.svg" },
    },
    {
      slug: "cotton-training-tee",
      category: "t-shirts",
      name: "Cotton training tee",
      spec: "Soft cotton, everyday wear",
      tag: "New",
      price: 34900,
      mrp: 49900,
      colours: ["#1B9800", "#142438", "#FFFFFF"],
      tint: "#EAF6E6",
      images: { front: "/images/catalogue/tshirt-green.svg", back: "/images/catalogue/tshirt.svg" },
    },
    {
      slug: "coach-polo",
      category: "t-shirts",
      name: "Coach polo",
      spec: "Collar polo with chest logo",
      tag: "Team pack",
      price: 64900,
      mrp: 89900,
      colours: ["#142438", "#0033B8"],
      tint: "#EBEEF4",
      images: { front: "/images/catalogue/tshirt.svg", back: "/images/catalogue/tshirt-green.svg" },
    },
    {
      slug: "team-hoodie",
      category: "t-shirts",
      name: "Team hoodie",
      spec: "Fleece-lined, kangaroo pocket",
      tag: "New",
      price: 99900,
      mrp: 139900,
      colours: ["#E6222E", "#142438", "#4A5B73"],
      tint: "#FDECEC",
      images: { front: "/images/catalogue/tshirt-red.svg", back: "/images/catalogue/tshirt.svg" },
    },
  ],
  trophies: [
    {
      slug: "winner-cup-trophy",
      category: "trophies",
      name: "Winner cup trophy",
      spec: "Metal cup with engraved base",
      tag: "Engraving",
      price: 89900,
      mrp: null,
      colours: ["#FFCC0D", "#C0C7D1"],
      tint: "#FFF8E1",
      images: { front: "/images/catalogue/trophy.svg" },
    },
    {
      slug: "sports-day-medal-pack",
      category: "trophies",
      name: "Sports day medal pack",
      spec: "Set of 10 medals with ribbons",
      tag: "Bulk pack",
      price: 125000,
      mrp: null,
      colours: ["#FFCC0D", "#94A3B8", "#B45309"],
      tint: "#EEF3FA",
      images: { front: "/images/catalogue/trophy.svg" },
    },
    {
      slug: "crystal-event-plaque",
      category: "trophies",
      name: "Crystal event plaque",
      spec: "Etched award with gift box",
      tag: "Custom print",
      price: 74900,
      mrp: null,
      colours: ["#CBD5E1"],
      tint: "#F1F5F9",
      images: { front: "/images/catalogue/trophy.svg" },
    },
    {
      slug: "star-shield-award",
      category: "trophies",
      name: "Star shield award",
      spec: "Wood and metal finish shield",
      tag: "Engraving",
      price: 64900,
      mrp: null,
      colours: ["#92400E", "#FFCC0D"],
      tint: "#F8F1E7",
      images: { front: "/images/catalogue/trophy.svg" },
    },
  ],
  toys: [
    {
      slug: "wooden-balance-blocks",
      category: "toys",
      name: "Wooden balance blocks",
      spec: "Smooth edges, safe finish",
      tag: "Gift pick",
      price: 79900,
      mrp: null,
      colours: ["#C99A62", "#0033B8", "#E6222E"],
      tint: "#F6EFE6",
      images: { front: "/images/catalogue/wooden.svg" },
    },
    {
      slug: "wooden-bowling-set",
      category: "toys",
      name: "Wooden bowling set",
      spec: "Indoor pins and rolling ball",
      tag: "New",
      price: 94900,
      mrp: null,
      colours: ["#C99A62", "#1B9800"],
      tint: "#EAF6E6",
      images: { front: "/images/catalogue/wooden.svg" },
    },
    {
      slug: "wooden-ring-toss",
      category: "toys",
      name: "Wooden ring toss",
      spec: "Classic garden & playroom game",
      tag: "Gift pick",
      price: 69900,
      mrp: null,
      colours: ["#C99A62", "#FFCC0D", "#00A9E0"],
      tint: "#FFF8E1",
      images: { front: "/images/catalogue/wooden.svg" },
    },
    {
      slug: "wooden-activity-board",
      category: "toys",
      name: "Wooden activity board",
      spec: "Hands-on play for young kids",
      tag: "New",
      price: 119900,
      mrp: null,
      colours: ["#C99A62"],
      tint: "#EEF3FA",
      images: { front: "/images/catalogue/wooden.svg" },
    },
  ],
} as const;

export type GuideCategory = "surfaces" | "planning" | "care" | "safety";

export type FieldNoteGuide = {
  slug: string;
  title: string;
  category: GuideCategory;
  categoryLabel: string;
  wordCount: number;
  minutes: number;
  cover: string;
  excerpt: string;
  featured: boolean;
  published: boolean;
};

export function estimateReadMinutes(wordCount: number): number {
  return Math.max(1, Math.round(wordCount / 200));
}

export const fieldNoteCategories: readonly {
  id: "all" | GuideCategory;
  label: string;
  color: string;
}[] = [
  { id: "all", label: "All", color: "#142438" },
  { id: "surfaces", label: "Surfaces", color: "#1B9800" },
  { id: "planning", label: "Planning", color: "#0033B8" },
  { id: "care", label: "Care", color: "#00A9E0" },
  { id: "safety", label: "Safety", color: "#E6222E" },
];

// Planned buyer guides. Reading times are calculated from wordCount (~200 wpm), not typed manually.
// TODO(content): GoPlay site team writes full guide copy and replaces representative covers.
export const fieldNotesData: readonly FieldNoteGuide[] = [
  {
    slug: "artificial-turf-or-natural-grass-school-ground",
    title: "Artificial turf or natural grass: what suits a school ground?",
    category: "surfaces",
    categoryLabel: "Surfaces",
    wordCount: 1400,
    minutes: estimateReadMinutes(1400),
    cover: "/images/home/football-after.jpg",
    excerpt:
      "Cost over ten years, upkeep, playing hours and weather: a plain comparison for school heads and trustees.",
    featured: true,
    published: true,
  },
  {
    slug: "how-much-space-does-a-box-cricket-court-need",
    title: "How much space does a box cricket court need?",
    category: "planning",
    categoryLabel: "Planning",
    wordCount: 1000,
    minutes: estimateReadMinutes(1000),
    cover: "/images/home/cricket-after.jpg",
    excerpt:
      "Common length, width and net height options for rooftops, societies and open plots.",
    featured: false,
    published: true,
  },
  {
    slug: "acrylic-or-pu-choosing-a-court-surface",
    title: "Acrylic or PU: choosing a court surface",
    category: "surfaces",
    categoryLabel: "Surfaces",
    wordCount: 1200,
    minutes: estimateReadMinutes(1200),
    cover: "/images/home/goplay-court-after.jpg",
    excerpt:
      "Bounce, cushion, grip and outdoor durability compared side by side in plain language.",
    featured: false,
    published: true,
  },
  {
    slug: "simple-care-routine-for-your-turf",
    title: "A simple care routine for your turf",
    category: "care",
    categoryLabel: "Care",
    wordCount: 800,
    minutes: estimateReadMinutes(800),
    cover: "/images/catalogue/football.jpg",
    excerpt:
      "What to brush, rinse and inspect every week, month and monsoon to keep turf playing true.",
    featured: false,
    published: true,
  },
  {
    slug: "playground-safety-surfaces-explained",
    title: "Playground safety surfaces, explained",
    category: "safety",
    categoryLabel: "Safety",
    wordCount: 1200,
    minutes: estimateReadMinutes(1200),
    cover: "/images/menu-playground.jpg",
    excerpt:
      "EPDM rubber, tiles and turf: how soft surfaces reduce impact under swings and slides.",
    featured: false,
    published: true,
  },
  {
    slug: "floodlights-for-evening-play-what-to-plan",
    title: "Floodlights for evening play: what to plan",
    category: "planning",
    categoryLabel: "Planning",
    wordCount: 950,
    minutes: estimateReadMinutes(950),
    cover: "/images/home/basketball-after.jpg",
    excerpt:
      "Pole placement, glare control and even coverage so evening matches stay bright in every corner.",
    featured: false,
    published: true,
  },
  {
    slug: "when-does-a-court-need-re-coating",
    title: "When does a court need re-coating?",
    category: "care",
    categoryLabel: "Care",
    wordCount: 750,
    minutes: estimateReadMinutes(750),
    cover: "/images/menu-courts.jpg",
    excerpt:
      "Signs of wear, fading lines and drainage puddles that tell you it is time to refresh your court.",
    featured: false,
    published: true,
  },
  {
    slug: "fall-height-and-soft-flooring-for-play-areas",
    title: "Fall height and soft flooring for play areas",
    category: "safety",
    categoryLabel: "Safety",
    wordCount: 1000,
    minutes: estimateReadMinutes(1000),
    cover: "/images/catalogue/playground.jpg",
    excerpt:
      "Matching rubber cushioning thickness to the tallest slide or climbing frame on your site.",
    featured: false,
    published: true,
  },
];

export const fieldNotesMeta = {
  number: "14",
  eyebrow: "Field notes",
  sub: "Short, plain guides from our site team: surfaces, sizes, care and safety.",
  byline: "GoPlay site team",
  startHereLabel: "Start here",
  allGuidesLabel: "All guides",
  allGuidesHref: "/guides",
  checklistTitle: "Planning a ground? Get the free planning checklist.",
  checklistLine:
    "One page: space, surface, drainage, lighting, budget. Sent to your email.",
  checklistCta: "Send me the checklist",
  checklistConsent:
    "We will email you the checklist and occasional updates. Unsubscribe any time.",
  // TODO(content): set to the real hosted PDF URL. In production, the checklist banner stays hidden while null.
  checklistPdfUrl: null as string | null,
} as const;

export type PlannerSportId =
  | "football"
  | "box-cricket"
  | "basketball"
  | "tennis"
  | "pickleball"
  | "playground";

export type PlannerSport = {
  id: PlannerSportId;
  name: string;
  fill: string;
  edge: string;
  line: string;
  presets: readonly (readonly [string, number, number])[];
};

// Example rounded sizes (metres). Sliders/steppers: length 6–110 m, width 4–75 m.
// TODO(content): GoPlay confirms the presets it uses most.
export const plannerSports: readonly PlannerSport[] = [
  {
    id: "football",
    name: "Football",
    fill: "#2FA21A",
    edge: "#1D6B0F",
    line: "#FFFFFF",
    presets: [
      ["5-a-side", 40, 20],
      ["7-a-side", 60, 40],
      ["Full size", 100, 64],
    ],
  },
  {
    id: "box-cricket",
    name: "Box cricket",
    fill: "#279012",
    edge: "#195E0B",
    line: "#FFFFFF",
    presets: [
      ["Small", 24, 12],
      ["Standard", 30, 15],
      ["Large", 36, 18],
    ],
  },
  {
    id: "basketball",
    name: "Basketball",
    fill: "#1F4FC4",
    edge: "#113080",
    line: "#FFFFFF",
    presets: [
      ["Half court", 15, 14],
      ["Full court", 28, 15],
    ],
  },
  {
    id: "tennis",
    name: "Tennis",
    fill: "#1F4FC4",
    edge: "#113080",
    line: "#FFFFFF",
    presets: [
      ["Doubles court", 24, 11],
      ["With run-off", 36, 18],
    ],
  },
  {
    id: "pickleball",
    name: "Pickleball",
    fill: "#2E7D8C",
    edge: "#1C515C",
    line: "#FFFFFF",
    presets: [
      ["Court", 13, 6],
      ["With run-off", 18, 9],
    ],
  },
  {
    id: "playground",
    name: "Playground",
    fill: "#C4422F",
    edge: "#8B2B1D",
    line: "#FFCC0D",
    presets: [
      ["Small", 10, 8],
      ["Medium", 15, 12],
      ["Large", 25, 20],
    ],
  },
];

export function getGroundSizeClass(m2: number): "Small" | "Medium" | "Large" {
  if (m2 < 300) return "Small";
  if (m2 < 1500) return "Medium";
  return "Large";
}

export const plannerMeta = {
  number: "15",
  eyebrow: "Plan your ground",
  line1: "Design your ground.",
  line2: "Right here.",
  sub: "Pick a sport, set the size and watch it take shape. We take it from here, with a free site visit.",
  ctaLabel: "Get my free quote",
  faqLabel: "How much does it cost?",
  faqTitle: "How much does a turf ground cost?",
  // TODO(content): confirm wording with GoPlay. No prices here.
  faqAnswer:
    "It depends on the size, the base work your site needs and the turf you choose. We give an exact, itemised quote after a free site visit.",
  faqGuideHref: "/guides/artificial-turf-or-natural-grass-school-ground",
  faqGuideLabel: "Read the turf comparison guide",
  footnote:
    "Price comes after a free site visit, because base work differs on every site. Sizes are examples; we measure on site.",
} as const;
