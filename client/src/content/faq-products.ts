export type FaqCategoryKey =
  | "all"
  | "buying"
  | "products"
  | "installation"
  | "after";

export type FaqCategory = {
  key: FaqCategoryKey;
  label: string;
};

export type ProductFaqItem = {
  id: string;
  category: Exclude<FaqCategoryKey, "all">;
  question: string;
  answer: string;
  /**
   * True when the answer still needs GoPlay confirmation (or contains "XX").
   * Items with `todo: true` are NEVER included in JSON-LD and are hidden in production builds.
   */
  todo: boolean;
  todoNote?: string;
};

export const faqCategories: readonly FaqCategory[] = [
  { key: "all", label: "All" },
  { key: "buying", label: "Buying & quotes" },
  { key: "products", label: "Products" },
  { key: "installation", label: "Installation" },
  { key: "after", label: "After handover" },
];

export const productFaqCopy = {
  eyebrow: "09 · FAQ",
  titleBefore: "Questions people ask ",
  titleHighlight: "on site.",
  line: "Straight answers about buying, products, installation and care.",
  askPrompt: "Didn't find your question?",
  askLinkLabel: "Ask us",
} as const;

export const productFaqs: readonly ProductFaqItem[] = [
  {
    id: "how-to-get-price",
    category: "buying",
    question: "How do I get a price?",
    answer:
      "Send us your space details using the quote form, or call us. Our team looks at your site and requirements, then shares a quote. The quote is free.",
    todo: false,
  },
  {
    id: "site-visit-before-quote",
    category: "buying",
    question: "Do you visit the site before quoting?",
    answer:
      "For most builds, yes. We visit and measure the ground first, so the quote matches the actual work.",
    todo: true,
    todoNote: "TODO(content): confirm site-visit policy",
  },
  {
    id: "can-i-buy-online",
    category: "buying",
    question: "Can I buy online?",
    answer:
      "Only T-shirts and trophies are sold online, in the Shop. You need to sign in to order. Courts, turf, play areas, flooring and training equipment are quoted for your site.",
    todo: false,
  },
  {
    id: "right-surface",
    category: "products",
    question: "Which surface is right for my sport?",
    answer:
      "It depends on the sport, whether it is indoor or outdoor, how often it is used and your budget. Each product page lists the surfaces we offer, and our team will suggest the best fit for your ground.",
    todo: false,
  },
  {
    id: "multi-sport-court",
    category: "products",
    question: "Can one court work for several sports?",
    answer:
      "Yes. A Multi Sports court is lined for more than one sport, for example basketball, volleyball and badminton on the same surface.",
    todo: false,
  },
  {
    id: "installation-duration",
    category: "installation",
    question: "How long does installation take?",
    answer:
      "It depends on the size of the ground, the surface and the site condition. We share a clear timeline with your quote, before any work starts.",
    todo: false,
  },
  {
    id: "work-in-my-city",
    category: "installation",
    question: "Do you work in my city?",
    answer:
      "We install across India with our own crews. Tell us your location in the quote form and we will confirm.",
    todo: true,
    todoNote: "TODO(content): confirm cities/states",
  },
  {
    id: "warranty",
    category: "after",
    question: "Is there a warranty?",
    answer:
      "Yes. Surfaces come with an XX-year warranty. Full terms are shared with your quote.",
    todo: true,
    todoNote: "TODO(content): warranty period and terms (never ship XX)",
  },
  {
    id: "post-install-maintenance",
    category: "after",
    question: "Do you maintain courts after installation?",
    answer:
      "Yes. Our Care service covers cleaning, repainting and repairs, as a one-time visit or a plan.",
    todo: false,
  },
];

/** Confirmed FAQs only — always used for FAQPage JSON-LD and production rendering. */
export function getConfirmedProductFaqs(): ProductFaqItem[] {
  return productFaqs.filter((item) => !item.todo);
}

/** Visible FAQs for the current environment (never ships TODO / "XX" items in production). */
export function getVisibleProductFaqs(): ProductFaqItem[] {
  return process.env.NODE_ENV === "production"
    ? getConfirmedProductFaqs()
    : [...productFaqs];
}

/** Build FAQPage JSON-LD strictly from confirmed questions (no TODO items). */
export function buildProductFaqJsonLd() {
  const confirmed = getConfirmedProductFaqs();
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: confirmed.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}
