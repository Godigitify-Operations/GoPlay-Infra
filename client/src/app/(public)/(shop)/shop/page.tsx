import type { Metadata } from "next";

import { ButtonLink } from "@/components/sections/button-link";
import { LinkCardGrid } from "@/components/sections/link-card-grid";
import { PageHero } from "@/components/sections/page-hero";
import { Section } from "@/components/sections/section";
import { routes } from "@/config/routes";
import { pageTitles } from "@/content/en/pages";
import { shopCopy as copy } from "@/content/en/shop";
import { getShopCategories } from "@/features/shop/queries";

export const metadata: Metadata = { title: pageTitles.shop };

export default async function ShopPage() {
  const categories = await getShopCategories();

  return (
    <>
      <PageHero
        title={copy.heroTitle}
        text={copy.heroText}
        image="/images/catalogue/tshirt-red.svg"
      />
      <Section title={copy.categoriesTitle}>
        <LinkCardGrid
          cards={categories.map((category) => ({
            href: routes.public.shopCategory(category.slug),
            title: category.name,
            image: category.image,
          }))}
        />
      </Section>
      <Section title={copy.popularTitle} muted>
        <LinkCardGrid
          cards={categories.flatMap((category) =>
            category.items.map((item) => ({
              href: routes.public.shopItem(category.slug, item.slug),
              title: item.name,
              text: copy.pricePending,
              image: item.image,
            })),
          )}
        />
      </Section>
      <Section
        id="bulk"
        title={copy.bulkTitle}
        text={copy.bulkText}
        action={
          <ButtonLink href={routes.public.quote}>{copy.bulkButton}</ButtonLink>
        }
      />
    </>
  );
}
