import type { Metadata } from "next";

import { PageHero } from "@/components/sections/page-hero";
import { Section } from "@/components/sections/section";
import { routes } from "@/config/routes";
import { pageTitles, searchCopy } from "@/content/en/pages";
import { getProductGroups, getServiceGroups } from "@/features/catalogue/queries";
import { SearchResults } from "@/features/search/components/search-results";

export const metadata: Metadata = { title: pageTitles.search };

export default async function SearchPage() {
  const [products, services] = await Promise.all([
    getProductGroups(),
    getServiceGroups(),
  ]);
  const cards = [
    ...products.flatMap((group) =>
      group.entries.map((entry) => ({
        ...entry,
        href: routes.public.product(entry.slug),
      })),
    ),
    ...services.flatMap((group) =>
      group.entries.map((entry) => ({
        ...entry,
        href: routes.public.service(entry.slug),
      })),
    ),
  ].map(({ href, name, summary, image }) => ({
    href,
    title: name,
    text: summary,
    image,
  }));

  return (
    <>
      <PageHero title={pageTitles.search} text={searchCopy.text} />
      <Section>
        <SearchResults cards={cards} />
      </Section>
    </>
  );
}
