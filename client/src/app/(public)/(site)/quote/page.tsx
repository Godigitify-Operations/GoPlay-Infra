import type { Metadata } from "next";

import { PageHero } from "@/components/sections/page-hero";
import { ProcessSteps } from "@/components/sections/process-steps";
import { enquiryCopy } from "@/content/en/enquiries";
import { pageTitles } from "@/content/en/pages";
import { QuoteSection } from "@/features/enquiries/components/quote-section";

export const metadata: Metadata = { title: pageTitles.quote };

export default function QuotePage() {
  return (
    <>
      <PageHero title={pageTitles.quote} text={enquiryCopy.text} />
      <QuoteSection full />
      <ProcessSteps />
    </>
  );
}
