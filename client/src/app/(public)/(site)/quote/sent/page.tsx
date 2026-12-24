import type { Metadata } from "next";

import { ButtonLink } from "@/components/sections/button-link";
import { PageHero } from "@/components/sections/page-hero";
import { ProcessSteps } from "@/components/sections/process-steps";
import { routes } from "@/config/routes";
import { enquiryCopy } from "@/content/en/enquiries";
import { pageTitles } from "@/content/en/pages";

export const metadata: Metadata = { title: pageTitles.quoteSent };

export default function QuoteSentPage() {
  return (
    <>
      <PageHero title={enquiryCopy.sentTitle} text={enquiryCopy.sentText}>
        <ButtonLink href={routes.public.projects}>{enquiryCopy.sentNext}</ButtonLink>
      </PageHero>
      <ProcessSteps />
    </>
  );
}
