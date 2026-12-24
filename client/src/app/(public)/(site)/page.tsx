import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";

import { ButtonLink } from "@/components/sections/button-link";
import { CtaBand } from "@/components/sections/cta-band";
import { LinkCardGrid } from "@/components/sections/link-card-grid";
import { PageHero } from "@/components/sections/page-hero";
import { ProcessSteps } from "@/components/sections/process-steps";
import { Section } from "@/components/sections/section";
import { routes } from "@/config/routes";
import { site } from "@/config/site";
import { ctaCopy, homeCopy } from "@/content/en/pages";
import { shellCopy } from "@/content/en/public-shell";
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
      {/* Mobile full-bleed hero */}
      <section className="relative flex min-h-[calc(100dvh-4rem)] flex-col justify-end overflow-hidden bg-[#0B0F19] md:hidden">
        <Image
          src="/images/hero-campus.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[50%_40%]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-[#0B0F19] from-32% via-[#0B0F19]/80 via-50% to-transparent to-78%"
        />

        <div className="relative z-10 flex flex-col gap-5 px-5 pt-32 pb-6">
          <div className="flex flex-col gap-3">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[#C99A45] uppercase">
              {homeCopy.heroEyebrow}
            </p>
            <h1 className="text-[38px] leading-[1.06] font-bold tracking-[-0.025em] text-balance text-white">
              {homeCopy.heroTitle}
            </h1>
            <p className="max-w-[34ch] text-[16px] leading-[1.45] text-[#CBD5E1]">
              {homeCopy.heroText}
            </p>
          </div>

          <div className="flex items-center gap-6 pt-1">
            <Link
              href={routes.public.products}
              className="inline-flex h-12 items-center justify-center rounded-full bg-white px-6 text-[15px] font-semibold text-[#0B0F19] transition-colors hover:bg-[#F1F5F9]"
            >
              {homeCopy.heroExplore}
            </Link>
            <Link
              href={routes.public.projects}
              className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-white transition-opacity hover:opacity-80"
            >
              <span>{homeCopy.heroProjects}</span>
              <LuArrowRight aria-hidden className="size-4 stroke-[2]" />
            </Link>
          </div>

          <div className="pt-2">
            <Link
              href={routes.public.quote}
              className="flex h-14 w-full items-center justify-between rounded-2xl bg-gradient-to-r from-[#0B1120] via-[#0F2461] to-[#0A3499] px-5 text-white shadow-[0_12px_32px_-8px_rgba(0,0,0,0.6)] ring-1 ring-white/10"
            >
              <span className="text-[16px] font-semibold">
                {shellCopy.quoteStickyLabel}
              </span>
              <span className="flex items-center gap-1.5 text-[14px] font-medium text-white/90">
                <span>{shellCopy.quoteStickyMeta}</span>
                <LuArrowRight aria-hidden className="size-4 stroke-[2]" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Desktop hero */}
      <div className="hidden md:block">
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
      </div>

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
