import type { Metadata } from "next";

import { PageHero } from "@/components/sections/page-hero";
import { Section } from "@/components/sections/section";
import { pageTitles, policyCopy } from "@/content/en/pages";

export const metadata: Metadata = { title: pageTitles.privacy };

export default function PrivacyPage() {
  return (
    <>
      <PageHero title={pageTitles.privacy} />
      <Section>
        <p className="max-w-3xl text-lg text-muted-foreground">
          {policyCopy.pending}
        </p>
      </Section>
    </>
  );
}
