export type SlideKey =
  | "football"
  | "tennis"
  | "pickleball"
  | "basketball"
  | "track"
  | "play"
  | "multi"
  | "care";

export type QuickSize = {
  label: string;
  length?: number;
  width?: number;
  sizeParam?: string;
  display?: string;
};

export type CtaSlide = {
  key: SlideKey;
  eyebrow: string;
  ghost: string;
  line: string;
  bg: string;
  accent: string;
  chips: readonly [string, string, string];
  size: string;
  quickSizes: readonly QuickSize[];
  /** Transparent PNG/WebP player cut-out; null uses the arch photo fallback. */
  player: string | null;
  photo: string;
  photoAlt: string;
  photoPos: string;
  href: string;
};

export type StripItem = {
  label: string;
  kind: "Sport" | "Product" | "Service";
  thumb: string;
  /** When set, clicking jumps the CTA card to that slide. */
  slide?: SlideKey;
  /** Used when the item is a Product or Service link instead of a slide trigger. */
  href?: string;
};

// Routes where the layout-level global CTA must NOT render.
// Home ("/") renders it directly as Section 15; About ("/about") renders it directly inside AboutMotionShell.
export const ctaHiddenRoutes = [
  "/",
  "/about",
  "/contact",
  "/cart",
  "/checkout",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/account",
  "/quote",
  "/search",
  "/admin",
] as const;

// TODO(content): confirm promises ("Free site visit", "Itemised quote") apply across service areas.
export const ctaCopy = {
  primaryCta: "Get my free quote",
  whatsappCta: "WhatsApp us",
  quickSizeLabel: "QUICK SIZE",
  careLine: "We visit, check the ground and plan care with you.",
  costLink: "How much does it cost?",
  costHref: "/guides/turf-ground-cost",
  callLink: "Call us",
  priceNote:
    "Price comes after a free site visit, because base work differs on every site. Sizes are examples; we measure on site.",
  promises: ["Free site visit", "Itemised quote"],
  stripEyebrow: "EVERYTHING WE BUILD AND SUPPLY",
  stripHint: "Tap a sport to see it above",
  placeholderTag: "Player cut-out to be added",
} as const;

// TODO(content): confirm GoPlay offers each slide, chip, size, and replace fallback photos with
// transparent player cut-outs (public/images/cta/players/*.png) once delivered. Add box cricket
// once its cut-out exists.
export const ctaSlides: readonly CtaSlide[] = [
  {
    key: "football",
    eyebrow: "SPORT · FOOTBALL",
    ghost: "FOOTBALL",
    line: "Turf, shock pad and drainage, planned for how much it is played.",
    bg: "#E6F4E0",
    accent: "#1B9800",
    chips: ["Synthetic turf", "Shock pad", "Goals & nets"],
    size: "5 · 7 · 11-a-side",
    quickSizes: [
      { label: "5-a-side", length: 40, width: 20 },
      { label: "7-a-side", length: 60, width: 40 },
      { label: "Full size", length: 100, width: 64 },
    ],
    player: null,
    photo: "/images/photos/football-five-a-side.webp",
    photoAlt: "Five-a-side football match on a floodlit turf",
    photoPos: "50% 45%",
    href: "/products/football",
  },
  {
    key: "tennis",
    eyebrow: "SPORT · TENNIS",
    ghost: "TENNIS",
    line: "True bounce acrylic courts with fencing and match-ready lights.",
    bg: "#E8EEFF",
    accent: "#0033B8",
    chips: ["Acrylic surface", "Floodlights", "Fencing & nets"],
    size: "23.77 × 10.97 m",
    quickSizes: [
      { label: "Doubles", length: 24, width: 11 },
      { label: "With run-off", length: 36, width: 18 },
    ],
    player: null,
    photo: "/images/photos/tennis-blue.webp",
    photoAlt: "Blue and green hard tennis courts beside trees",
    photoPos: "65% 50%",
    href: "/products/tennis",
  },
  {
    key: "pickleball",
    eyebrow: "SPORT · PICKLEBALL",
    ghost: "PICKLEBALL",
    line: "Dedicated or multi-court layouts for clubs, rooftops and societies.",
    bg: "#FFF5D1",
    accent: "#B38600",
    chips: ["Cushion acrylic", "Nets & posts", "Multi-court layout"],
    size: "13.41 × 6.10 m",
    quickSizes: [
      { label: "Court", length: 13, width: 6 },
      { label: "With run-off", length: 18, width: 9 },
    ],
    player: null,
    photo: "/images/photos/pickleball-courts.webp",
    photoAlt: "Outdoor pickleball courts in blue and green",
    photoPos: "50% 50%",
    href: "/products/pickleball",
  },
  {
    key: "basketball",
    eyebrow: "SPORT · BASKETBALL",
    ghost: "BASKETBALL",
    line: "All-weather courts with grip, poles, backboards and crisp lines.",
    bg: "#E0F5FC",
    accent: "#0086B3",
    chips: ["PU / acrylic", "Poles & boards", "Line marking"],
    size: "28 × 15 m",
    quickSizes: [
      { label: "Half court", length: 15, width: 14 },
      { label: "Full court", length: 28, width: 15 },
    ],
    player: null,
    photo: "/images/photos/basketball-rain.webp",
    photoAlt: "Green outdoor basketball court beside a red building",
    photoPos: "50% 45%",
    href: "/products/basketball",
  },
  {
    key: "track",
    eyebrow: "SPORT · ATHLETICS",
    ghost: "TRACK",
    line: "Synthetic tracks from jogging loops to full 400 m.",
    bg: "#E8EEFF",
    accent: "#0033B8",
    chips: ["PU track", "Lane marking", "Drainage base"],
    size: "400 m · 6–8 lanes",
    quickSizes: [
      { label: "Jogging loop", sizeParam: "200 m", display: "200 m" },
      { label: "400 m", sizeParam: "400 m", display: "400 m" },
    ],
    player: null,
    photo: "/images/photos/track-lanes.webp",
    photoAlt: "Numbered lanes on a red synthetic running track",
    photoPos: "50% 50%",
    href: "/products/athletics",
  },
  {
    key: "play",
    eyebrow: "SPORT · KIDS PLAY",
    ghost: "PLAY",
    line: "Soft EPDM safety flooring and play gear sized for your campus.",
    bg: "#FFF5D1",
    accent: "#B38600",
    chips: ["EPDM flooring", "Play equipment", "Custom shapes"],
    size: "Shaped to your space",
    quickSizes: [
      { label: "Small", length: 10, width: 8 },
      { label: "Medium", length: 15, width: 12 },
      { label: "Large", length: 25, width: 20 },
    ],
    player: null,
    photo: "/images/photos/playground-yellow.webp",
    photoAlt: "Climbing frame and slide on yellow safety flooring",
    photoPos: "50% 50%",
    href: "/products/playground",
  },
  {
    key: "multi",
    eyebrow: "SPORT · MULTI-SPORT",
    ghost: "MULTI-SPORT",
    line: "One durable surface marked cleanly so every period has a court.",
    bg: "#E6F4E0",
    accent: "#1B9800",
    chips: ["Colour lines", "Interlocking tiles", "Movable posts"],
    size: "2 to 4 sports",
    quickSizes: [
      { label: "Compact", length: 20, width: 12 },
      { label: "Standard", length: 28, width: 15 },
      { label: "Large", length: 32, width: 19 },
    ],
    player: null,
    photo: "/images/photos/basketball-colour.webp",
    photoAlt: "Aerial view of a basketball court in blue, red and yellow",
    photoPos: "50% 50%",
    href: "/services",
  },
  {
    key: "care",
    eyebrow: "SERVICE · GROUND CARE",
    ghost: "CARE",
    line: "Scheduled brushing, infill top-ups, repairs and fresh line marking.",
    bg: "#E0F5FC",
    accent: "#0086B3",
    chips: ["Care visits", "Repairs & top-ups", "Line repainting"],
    size: "Visits planned with you",
    quickSizes: [],
    player: null,
    photo: "/images/photos/badminton-shuttles.webp",
    photoAlt: "Shuttlecocks and a racket on a green badminton court",
    photoPos: "50% 50%",
    href: "/services",
  },
];

// TODO(content): confirm every item in the strip and replace placeholder photos with GoPlay assets.
export const stripItems: readonly StripItem[] = [
  { label: "Football turf", kind: "Sport", slide: "football", thumb: "/images/photos/football-corner.webp" },
  { label: "Synthetic turf", kind: "Product", href: "/products", thumb: "/images/photos/turf-closeup.webp" },
  { label: "Tennis court", kind: "Sport", slide: "tennis", thumb: "/images/photos/tennis-cyan.webp" },
  { label: "Floodlights", kind: "Product", href: "/services", thumb: "/images/photos/tennis-night.webp" },
  { label: "Pickleball", kind: "Sport", slide: "pickleball", thumb: "/images/photos/pickleball-aerial.webp" },
  { label: "Hoops & boards", kind: "Product", href: "/products", thumb: "/images/photos/basketball-rain.webp" },
  { label: "Basketball", kind: "Sport", slide: "basketball", thumb: "/images/photos/basketball-campus.webp" },
  { label: "Running track", kind: "Sport", slide: "track", thumb: "/images/photos/track-numbers.webp" },
  { label: "Kids play area", kind: "Sport", slide: "play", thumb: "/images/photos/playground-tower.webp" },
  { label: "Multi-sport", kind: "Sport", slide: "multi", thumb: "/images/photos/futsal-blue-hall.webp" },
  { label: "Wooden flooring", kind: "Product", href: "/services", thumb: "/images/photos/badminton-wood-hall.webp" },
  { label: "Ground care", kind: "Service", slide: "care", thumb: "/images/photos/cricket-nets-lanes.webp" },
];
