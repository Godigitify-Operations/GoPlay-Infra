import type { Metadata } from "next";

import { CtaBand } from "@/components/sections/cta-band";
import { FaqList } from "@/components/sections/faq-list";
import { PageHero } from "@/components/sections/page-hero";
import { Section } from "@/components/sections/section";
import { faqCopy, pageTitles } from "@/content/en/pages";

export const metadata: Metadata = { title: pageTitles.faq };

export default function FaqPage() {
  return (
    <>
      <PageHero title={faqCopy.title} text={faqCopy.text} />
      {faqCopy.groups.map((group, index) => (
        <Section key={group.title} title={group.title} muted={index % 2 === 1}>
          <FaqList items={group.items} />
        </Section>
      ))}
      <CtaBand />
    </>
  );
}
