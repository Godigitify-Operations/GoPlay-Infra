import type { Metadata } from "next";

import { ButtonLink } from "@/components/sections/button-link";
import { LinkCardGrid } from "@/components/sections/link-card-grid";
import { PageHero } from "@/components/sections/page-hero";
import { Section } from "@/components/sections/section";
import { routes } from "@/config/routes";
import { catalogueCopy as copy } from "@/content/en/catalogue";
import { pageTitles } from "@/content/en/pages";
import { getProductGroups } from "@/features/catalogue/queries";
import { QuoteSection } from "@/features/enquiries/components/quote-section";

export const metadata: Metadata = { title: pageTitles.products };

export default async function ProductsPage() {
  const groups = await getProductGroups();

  return (
    <>
      <PageHero title={copy.productsTitle} text={copy.productsText} />
      {groups.map((group) => (
        <Section key={group.slug} id={group.slug} title={group.name}>
          <LinkCardGrid
            cards={group.entries.map((entry) => ({
            href: routes.public.product(entry.slug),
            title: entry.name,
            text: entry.summary,
            image: entry.image,
          }))}
          />
        </Section>
      ))}
      <Section
        muted
        title={copy.installTitle}
        text={copy.installText}
        action={
          <ButtonLink href={routes.public.services}>{copy.installLink}</ButtonLink>
        }
      />
      <QuoteSection />
    </>
  );
}
