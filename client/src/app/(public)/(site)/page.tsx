import type { Metadata } from "next";
import Link from "next/link";

import { ButtonLink } from "@/components/sections/button-link";
import { CtaBand } from "@/components/sections/cta-band";
import { LinkCardGrid } from "@/components/sections/link-card-grid";
import { PageHero } from "@/components/sections/page-hero";
import { ProcessSteps } from "@/components/sections/process-steps";
import { Section } from "@/components/sections/section";
import { routes } from "@/config/routes";
import { site } from "@/config/site";
import { ctaCopy, homeCopy } from "@/content/en/pages";
import { getProductGroups, getServiceGroups } from "@/features/catalogue/queries";
import { getIndustries } from "@/features/industries/queries";
import { getShopCategories } from "@/features/shop/queries";

export const metadata: Metadata = { title: { absolute: site.name } };

export default async function HomePage() {
  const [products, services, industries, shop] = await Promise.all([
    getProductGroups(),
    getServiceGroups(),
    getIndustries(),
    getShopCategories(),
  ]);

  return (
    <>
      <PageHero
        title={homeCopy.heroTitle}
        text={homeCopy.heroText}
        image="/images/home-hero.svg"
      >
        <ButtonLink href={routes.public.quote}>{ctaCopy.button}</ButtonLink>
        <ButtonLink href={routes.public.projects} variant="outline">
          {homeCopy.heroProjects}
        </ButtonLink>
      </PageHero>

      <Section
        title={homeCopy.sportsTitle}
        text={homeCopy.sportsText}
        action={
          <ButtonLink href={routes.public.products} variant="outline">
            {homeCopy.allProducts}
          </ButtonLink>
        }
      >
        <LinkCardGrid
          cards={products[0].entries.slice(0, 8).map((entry) => ({
            href: routes.public.product(entry.slug),
            title: entry.name,
            text: entry.summary,
            image: entry.image,
          }))}
        />
      </Section>

      <Section
        muted
        title={homeCopy.servicesTitle}
        action={
          <ButtonLink href={routes.public.services} variant="outline">
            {homeCopy.allServices}
          </ButtonLink>
        }
      >
        <ul className="border-t">
          {services.map((group) => (
            <li key={group.slug} className="border-b">
              <Link
                href={`${routes.public.services}#${group.slug}`}
                className="flex flex-col gap-1 py-5 hover:text-primary md:flex-row md:items-center md:gap-8"
              >
                <span className="text-xl font-semibold md:w-80 md:shrink-0">
                  {group.name}
                </span>
                <span className="text-muted-foreground">
                  {group.entries.map((entry) => entry.name).join(", ")}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section title={homeCopy.industriesTitle}>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {industries.map((industry) => (
            <li key={industry.slug}>
              <Link
                href={`${routes.public.industries}#${industry.slug}`}
                className="flex h-full items-center rounded-xl bg-primary p-5 text-lg font-semibold text-primary-foreground hover:bg-primary/90"
              >
                {industry.name}
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <ProcessSteps muted />

      <Section
        title={homeCopy.shopTitle}
        action={
          <ButtonLink href={routes.public.shop} variant="outline">
            {homeCopy.visitShop}
          </ButtonLink>
        }
      >
        <LinkCardGrid
          cards={shop.flatMap((category) =>
            category.items.map((item) => ({
              href: routes.public.shopItem(category.slug, item.slug),
              title: item.name,
              image: item.image,
            })),
          )}
        />
      </Section>

      <CtaBand />
    </>
  );
}
