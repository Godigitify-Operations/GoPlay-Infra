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
  /** Optional portrait/photo URL (e.g. "/images/testimonials/client-1.webp"). Falls back to initials. */
  avatar?: string | null;
  videoUrl?: string | null;
  videoPoster?: string | null;
  videoLabel?: string | null;
  captionsUrl?: string | null;
  isPlaceholder?: boolean;
};

// Honesty rule: keep empty until GoPlay provides at least 3 real, written-permission approved quotes.
// In production, the Testimonials section hides itself completely when fewer than 3 approved items exist.
// Add real quotes here (or wire FastAPI GET /testimonials?approved=true&limit=6).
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
    videoPoster: "/images/photos/football-stand.webp",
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
    videoPoster: "/images/photos/tennis-towers.webp",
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
    videoPoster: "/images/photos/basketball-rain.webp",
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
  number: "09",
  eyebrow: "Testimonials",
  line1: "In their",
  line2: "own words.",
  sub: "Principals, coaches and residents on what changed after their ground was built.",
  googleTitle: "Read our Google reviews",
  googleSub: "Live from our Google Business Profile",
  // TODO(content): set to GoPlay's real Google Business Profile reviews URL. Hidden while null.
  googleReviewsUrl: null as string | null,
} as const;
