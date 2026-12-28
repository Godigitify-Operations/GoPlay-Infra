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
  line: "Straight answers about quotes, the work itself and care after handover.",
  askPrompt: "Didn't find your question?",
  askLinkLabel: "Ask us",
} as const;

export const serviceFaqs: readonly ServiceFaqItem[] = [
  {
    id: "service-quote",
    category: "quotes",
    question: "How do I get a quote for a service?",
    answer:
      "Send us your space details using the quote form, or call us. We look at your site and requirements and share a quote. The quote is free.",
    todo: false,
  },
  {
    id: "service-site-visit",
    category: "quotes",
    question: "Do you visit the site first?",
    answer:
      "For most projects, yes. We visit and measure before we quote, so the quote matches the work.",
    todo: true,
    todoNote: "TODO: Confirm site-visit policy (hide live)",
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
      "Yes. We check the base first, then resurface, repair or upgrade it where that makes sense.",
    todo: true,
    todoNote: "TODO: Confirm resurfacing service (hide live)",
  },
  {
    id: "service-timeline",
    category: "process",
    question: "How long will the work take?",
    answer:
      "It depends on the size, the surface and the site condition. You get a clear timeline with the quote, before work starts.",
    todo: false,
  },
  {
    id: "service-warranty",
    category: "after",
    question: "Is there a warranty?",
    answer:
      "Yes. Work comes with an XX-year warranty. Full terms are shared with your quote.",
    todo: true,
    todoNote: "TODO: Warranty period and terms (hide live)",
  },
  {
    id: "service-maintenance",
    category: "after",
    question: "Do you offer maintenance?",
    answer:
      "Yes. Our Care service covers cleaning, repainting and repairs, as a one-time visit or a plan.",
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
