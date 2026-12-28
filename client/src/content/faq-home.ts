export type FaqItem = {
  id?: string;
  category: string;
  question: string;
  answer: string;
  confirmed: boolean;
};

export type FaqSectionData = {
  eyebrow?: string;
  heading: readonly [string, string];
  intro: string;
  categories: readonly string[];
  askPrompt?: string;
  askLinkLabel?: string;
  items: readonly FaqItem[];
};

export const faqHome: FaqSectionData = {
  eyebrow: "FAQ",
  heading: ["Before you", "call us."],
  intro:
    "Quick answers to what people ask us most: quotes, products, the work and care after handover.",
  categories: ["All", "Getting started", "Products and shop", "Work and care"],
  askPrompt: "Didn't find your question?",
  askLinkLabel: "Ask us",
  items: [
    {
      id: "what-goplay-does",
      category: "Getting started",
      question: "What does GoPlay Infra do?",
      answer:
        "We design, supply and install sports surfaces, play areas, courts, fitness equipment and furniture for schools, clubs, societies, homes and public spaces. One team handles the work from start to finish.",
      confirmed: true,
    },
    {
      id: "how-to-get-quote",
      category: "Getting started",
      question: "How do I get a quote?",
      answer:
        "Fill in the free quote form or call us. Tell us the space, the sport and the city, and our team gets back to you with a quote. The quote is free.",
      confirmed: true,
    },
    {
      id: "site-visit-first",
      category: "Getting started",
      question: "Do you visit the site first?",
      answer:
        "For most builds and repairs, yes. We visit and measure the ground first, so the quote matches the actual work.",
      confirmed: false,
    },
    {
      id: "buy-online",
      category: "Products and shop",
      question: "Can I buy online?",
      answer:
        "T-shirts and trophies are sold online in the Shop; you sign in to order. Courts, turf, play areas, flooring and training equipment are quoted for your site.",
      confirmed: true,
    },
    {
      id: "right-surface",
      category: "Products and shop",
      question: "Which surface is right for my sport?",
      answer:
        "It depends on the sport, indoor or outdoor use, how often it is played on and your budget. Each product page lists the surfaces we offer, and our team suggests the best fit for your ground.",
      confirmed: true,
    },
    {
      id: "project-timeline",
      category: "Work and care",
      question: "How long does a project take?",
      answer:
        "It depends on the size, the surface and the site condition. You get a clear timeline with your quote, before any work starts.",
      confirmed: true,
    },
    {
      id: "work-in-my-city",
      category: "Work and care",
      question: "Do you work in my city?",
      answer:
        "We install across India with our own crews. Tell us your location in the quote form and we will confirm.",
      confirmed: false,
    },
    {
      id: "warranty",
      category: "Work and care",
      question: "Is there a warranty?",
      answer:
        "Yes. Work comes with an XX-year warranty. Full terms are shared with your quote.",
      confirmed: false,
    },
    {
      id: "after-handover-care",
      category: "Work and care",
      question: "Do you look after it after handover?",
      answer:
        "Yes. Our Care service covers cleaning, repainting and repairs, as a one-time visit or a plan.",
      confirmed: true,
    },
  ],
};

/** Return a copy of an FAQ section containing only confirmed items (prevents unconfirmed items from entering RSC payloads). */
export function getConfirmedFaqSection(data: FaqSectionData): FaqSectionData {
  return {
    ...data,
    items: data.items.filter((item) => item.confirmed),
  };
}
