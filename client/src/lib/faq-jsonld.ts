import type { FaqItem } from "@/content/faq-home";

/** Build Schema.org FAQPage JSON-LD strictly from confirmed FAQ items. */
export function buildFaqJsonLd(items: readonly FaqItem[]) {
  const confirmed = items.filter((item) => item.confirmed);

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
