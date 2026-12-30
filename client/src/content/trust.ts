import { routes } from "@/config/routes";

export type TrustIconName = "shield" | "care" | "standard" | "shop";

export type TrustCardVariant =
  | "white"
  | "yellow"
  | "sky"
  | "ink"
  | "lilac"
  | "green"
  | "blue";

export type TrustCard = {
  id: string;
  size: "tall" | "small";
  variant: TrustCardVariant;
  kicker?: string;
  icon?: TrustIconName;
  title: string;
  line: string;
  ctaLabel?: string;
  href?: string;
  /** Decorative photo path; TODO(content) replace with GoPlay's own project photos. */
  photo?: string;
  /** Renders the shared India projects map inside the lower portion of the card. */
  hasMap?: boolean;
  /**
   * Honesty gate: cards with unconfirmed claims or "XX" copy MUST stay `false`.
   * In production builds, unconfirmed cards are hidden automatically so "XX" never ships.
   */
  confirmed: boolean;
};

export type TrustColumn = {
  id: string;
  layout: "tall" | "stack";
  cards: readonly TrustCard[];
};

export const trustCopy = {
  headingMain: "Only with GoPlay.",
  headingMuted: "The whole build, handled.",
  listAriaLabel: "Why GoPlay",
  prevLabel: "Previous",
  nextLabel: "Next",
} as const;

export const trustColumns: readonly TrustColumn[] = [
  {
    id: "col-india",
    layout: "tall",
    cards: [
      {
        id: "across-india",
        size: "tall",
        variant: "white",
        kicker: "WHERE WE WORK",
        title: "Built across India.",
        line: "Schools, clubs, societies and homes across many states.",
        ctaLabel: "See our projects",
        href: routes.public.projects,
        hasMap: true,
        // TODO(content): confirm states/cities before flipping to true.
        confirmed: false,
      },
    ],
  },
  {
    id: "col-one-team",
    layout: "tall",
    cards: [
      {
        id: "one-team",
        size: "tall",
        variant: "yellow",
        kicker: "START TO FINISH",
        title: "One team builds it all.",
        line: "We design, supply and install with our own team. No passing you between vendors.",
        ctaLabel: "How we work",
        href: routes.public.about,
        // TODO(content): replace with a real GoPlay crew-at-work photo.
        photo: "/images/photos/football-cage.webp",
        confirmed: true,
      },
    ],
  },
  {
    id: "col-site-visit",
    layout: "tall",
    cards: [
      {
        id: "site-visit",
        size: "tall",
        variant: "sky",
        kicker: "BEFORE THE QUOTE",
        title: "We see your ground first.",
        line: "A site visit and measurements, so the quote matches the build.",
        // TODO(content): replace with real court-lines site visit photo.
        photo: "/images/photos/bare-field.webp",
        // TODO(content): confirm site visits before quoting before flipping to true.
        confirmed: false,
      },
    ],
  },
  {
    id: "col-warranty-care",
    layout: "stack",
    cards: [
      {
        id: "warranty",
        size: "small",
        variant: "ink",
        icon: "shield",
        title: "Warranty on every build",
        line: "XX-year warranty on surfaces.",
        // TODO(content): replace with real turf close-up photo.
        photo: "/images/photos/turf-closeup.webp",
        // TODO(content): confirm warranty period/scope (NEVER ship "XX").
        confirmed: false,
      },
      {
        id: "care",
        size: "small",
        variant: "lilac",
        icon: "care",
        title: "Care after handover",
        line: "Cleaning, repainting and repairs when you need them.",
        // TODO(content): replace with real maintenance / court photo.
        photo: "/images/photos/pickleball-courts.webp",
        confirmed: true,
      },
    ],
  },
  {
    id: "col-standard-shop",
    layout: "stack",
    cards: [
      {
        id: "standard",
        size: "small",
        variant: "green",
        icon: "standard",
        title: "Made to standard",
        line: "Surfaces as per XX standards.",
        // TODO(content): replace with real tennis court photo.
        photo: "/images/photos/tennis-stadium.webp",
        // TODO(content): confirm exact standards GoPlay holds (NEVER ship "XX").
        confirmed: false,
      },
      {
        id: "shop",
        size: "small",
        variant: "blue",
        icon: "shop",
        title: "Kits and trophies online",
        line: "T-shirts and trophies are in the Shop. Sign in to order.",
        href: routes.public.shop,
        // TODO(content): replace with real kits / merchandise photo.
        photo: "/images/photos/polo-stack.webp",
        confirmed: true,
      },
    ],
  },
];

/**
 * Returns columns allowed for the current runtime environment.
 * In production builds, unconfirmed cards (including any "XX" placeholders)
 * are stripped cleanly and empty columns are dropped.
 */
export function getVisibleTrustColumns(): TrustColumn[] {
  const isProd = process.env.NODE_ENV === "production";
  return trustColumns
    .map((col) => ({
      ...col,
      cards: isProd ? col.cards.filter((c) => c.confirmed) : col.cards,
    }))
    .filter((col) => col.cards.length > 0);
}
