import type { Metadata } from "next";

import { LinkCardGrid } from "@/components/sections/link-card-grid";
import { PageHero } from "@/components/sections/page-hero";
import { ProcessSteps } from "@/components/sections/process-steps";
import { Section } from "@/components/sections/section";
import { routes } from "@/config/routes";
import { catalogueCopy as copy } from "@/content/en/catalogue";
import { pageTitles } from "@/content/en/pages";
import { getServiceGroups } from "@/features/catalogue/queries";
import { QuoteSection } from "@/features/enquiries/components/quote-section";

export const metadata: Metadata = { title: pageTitles.services };

export default async function ServicesPage() {
  const groups = await getServiceGroups();

  return (
    <>
      <PageHero title={copy.servicesTitle} text={copy.servicesText} />
      {groups.map((group) => (
        <Section key={group.slug} id={group.slug} title={group.name}>
          <LinkCardGrid
            cards={group.entries.map((entry) => ({
            href: routes.public.service(entry.slug),
            title: entry.name,
            text: entry.summary,
            image: entry.image,
          }))}
          />
        </Section>
      ))}
      <ProcessSteps />
      <QuoteSection />
    </>
  );
}
