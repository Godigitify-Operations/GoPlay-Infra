import type { Metadata } from "next";
import { Suspense } from "react";

import { CardGridSkeleton, EmptyState } from "@/components/site/cards";
import { CtaBand } from "@/components/site/cta-band";
import { FaqList } from "@/components/site/faq-list";
import { PageHero } from "@/components/site/page-hero";
import { Section } from "@/components/site/section";
import { getFaqs } from "@/lib/public-api";
import { groupBy } from "@/lib/group-by";

export const metadata: Metadata = {
  title: "Frequently asked questions",
  description: "Answers about our products, services, installation and orders.",
  alternates: { canonical: "/faq" },
};

async function Topics() {
  const faqs = await getFaqs();
  if (faqs.length === 0) return <EmptyState>TODO(content): FAQs from the client.</EmptyState>;
  const topics = groupBy(faqs, (f) => f.topic);
  return (
    <div className="max-w-3xl space-y-12">
      {[...topics.entries()].map(([topic, items]) => (
        <section key={topic}>
          <h2 className="mb-4 text-2xl font-bold tracking-tight text-ink">{topic}</h2>
          <FaqList faqs={items} />
        </section>
      ))}
    </div>
  );
}

export default function FaqPage() {
  return (
    <>
      <PageHero crumbs={[{ label: "FAQ" }]} title="Frequently asked questions" />
      <Section>
        <Suspense fallback={<CardGridSkeleton count={3} />}>
          <Topics />
        </Suspense>
      </Section>
      <CtaBand
        title="Still have a question?"
        text="Send us a message and our team will reply."
        href="/contact"
      />
    </>
  );
}
