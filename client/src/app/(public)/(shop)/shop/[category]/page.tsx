import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LinkCardGrid } from "@/components/sections/link-card-grid";
import { PageHero } from "@/components/sections/page-hero";
import { Section } from "@/components/sections/section";
import { routes } from "@/config/routes";
import { shopCopy as copy } from "@/content/en/shop";
import { getShopCategories, getShopCategory } from "@/features/shop/queries";

export async function generateStaticParams() {
  return (await getShopCategories()).map(({ slug }) => ({ category: slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/shop/[category]">): Promise<Metadata> {
  const category = await getShopCategory((await params).category);
  return { title: category?.name };
}

export default async function ShopCategoryPage({
  params,
}: PageProps<"/shop/[category]">) {
  const category = await getShopCategory((await params).category);
  if (!category) notFound();

  return (
    <>
      <PageHero title={category.name} />
      <Section>
        <LinkCardGrid
          cards={category.items.map((item) => ({
            href: routes.public.shopItem(category.slug, item.slug),
            title: item.name,
            text: copy.pricePending,
            image: item.image,
          }))}
        />
      </Section>
    </>
  );
}
