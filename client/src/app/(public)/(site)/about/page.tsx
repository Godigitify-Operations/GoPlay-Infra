import type { Metadata } from "next";

import { CtaBand } from "@/components/sections/cta-band";
import { PageHero } from "@/components/sections/page-hero";
import { ProcessSteps } from "@/components/sections/process-steps";
import { Section } from "@/components/sections/section";
import { aboutCopy, pageTitles } from "@/content/en/pages";

export const metadata: Metadata = { title: pageTitles.about };

export default function AboutPage() {
  return (
    <>
      <PageHero
        title={aboutCopy.heroTitle}
        text={aboutCopy.heroText}
        image="/images/home-hero.svg"
      />
      <Section title={aboutCopy.storyTitle}>
        {aboutCopy.story.map((paragraph) => (
          <p key={paragraph} className="max-w-3xl text-lg text-muted-foreground">
            {paragraph}
          </p>
        ))}
      </Section>
      <ProcessSteps muted />
      <CtaBand />
    </>
  );
}
