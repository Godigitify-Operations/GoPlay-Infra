import type { Metadata } from "next";
import { Suspense } from "react";

import { AboutHero } from "@/components/about/about-hero";
import { Credentials } from "@/components/about/credentials";
import { HowWeWork } from "@/components/about/how-we-work";
import { AboutMotionShell } from "@/components/about/motion/about-motion-shell";
import { PlaybookBoard } from "@/components/about/playbook-board";
import { Squad } from "@/components/about/squad";
import { StoryTrack } from "@/components/about/story-track";
import { TrustedBoard } from "@/components/about/trusted-board";
import { AcrossIndia } from "@/components/shared/across-india/across-india";
import { GlobalCta } from "@/components/shared/global-cta/global-cta";
import { pageTitles } from "@/content/en/pages";

export const metadata: Metadata = { title: pageTitles.about };

export default function AboutPage() {
  return (
    <AboutMotionShell>
      <AboutHero />
      <StoryTrack />
      <HowWeWork />
      <AcrossIndia number="04" id="across-india" hideEyebrow />
      <PlaybookBoard />
      <Squad />
      <Credentials />
      <TrustedBoard />
      <Suspense fallback={null}>
        <GlobalCta startAt="football" isAboutSection />
      </Suspense>
    </AboutMotionShell>
  );
}
