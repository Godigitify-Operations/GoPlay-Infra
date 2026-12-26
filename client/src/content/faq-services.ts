export type ServiceFaqCategoryKey = "all" | "quotes" | "process" | "after";

export type ServiceFaqCategory = {
  key: ServiceFaqCategoryKey;
  label: string;
};

export type ServiceFaqItem = {
  id: string;
  category: Exclude<ServiceFaqCategoryKey, "all">;
  question: string;
  answer: string;
  /**
   * True when the answer still needs GoPlay confirmation (or contains "XX").
   * Items with `todo: true` are NEVER included in JSON-LD and are hidden in production builds.
   */
  todo: boolean;
  todoNote?: string;
};

export const serviceFaqCategories: readonly ServiceFaqCategory[] = [
  { key: "all", label: "All" },
  { key: "quotes", label: "Quotes" },
  { key: "process", label: "Process" },
  { key: "after", label: "After handover" },
];

export const serviceFaqCopy = {
  eyebrow: "09 · FAQ",
  titleBefore: "Questions people ask ",
  titleHighlight: "on site.",
  line: "Straight answers about buying, products, installation and care.",
  askPrompt: "Didn't find your question?",
  askLinkLabel: "Ask us",
} as const;

export const serviceFaqs: readonly ServiceFaqItem[] = [
  {
    id: "service-quote",
    category: "quotes",
    question: "How do I get a quote for a service?",
    answer:
      "Share your site details, sport or equipment need and city through the quote form, or call us. Our team reviews your requirement and sends a free quote.",
    todo: false,
  },
  {
    id: "service-site-visit",
    category: "quotes",
    question: "Do you visit the site first?",
    answer:
      "For most builds, yes. We visit and measure the ground first, so the quote matches the actual work.",
    todo: true,
    todoNote: "TODO(content): confirm site-visit policy",
  },
  {
    id: "service-design-supply-install",
    category: "process",
    question: "What does design, supply and install include?",
    answer:
      "We plan the layout, supply the materials and install them with our own crews. You deal with one team from start to finish.",
    todo: false,
  },
  {
    id: "service-existing-ground",
    category: "process",
    question: "Can you work on an existing ground or court?",
    answer:
      "Yes. Tell us the current surface and condition in the quote form, and our team will suggest whether repair, re-topping or a fresh build fits best.",
    todo: false,
  },
  {
    id: "service-timeline",
    category: "process",
    question: "How long will the work take?",
    answer:
      "It depends on the size of the ground, the surface and the site condition. We share a clear timeline with your quote, before any work starts.",
    todo: false,
  },
  {
    id: "service-warranty",
    category: "after",
    question: "Is there a warranty?",
    answer:
      "Yes. Surfaces come with an XX-year warranty. Full terms are shared with your quote.",
    todo: true,
    todoNote: "TODO(content): confirm warranty period and terms (never ship XX)",
  },
  {
    id: "service-maintenance",
    category: "after",
    question: "Do you offer maintenance?",
    answer:
      "Yes. Our Care service covers cleaning, repainting and repairs, as a one-time visit or an ongoing plan.",
    todo: false,
  },
];

/** Confirmed FAQs only — always used for FAQPage JSON-LD and production rendering. */
export function getConfirmedServiceFaqs(): ServiceFaqItem[] {
  return serviceFaqs.filter((item) => !item.todo);
}

/** Visible FAQs for the current environment (never ships TODO / "XX" items in production). */
export function getVisibleServiceFaqs(): ServiceFaqItem[] {
  return process.env.NODE_ENV === "production"
    ? getConfirmedServiceFaqs()
    : [...serviceFaqs];
}

/** Build FAQPage JSON-LD strictly from confirmed questions (no TODO items). */
export function buildServiceFaqJsonLd() {
  const confirmed = getConfirmedServiceFaqs();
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
