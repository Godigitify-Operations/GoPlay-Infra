import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";

import { ButtonLink } from "@/components/sections/button-link";
import { FormField } from "@/components/sections/form-field";
import { LinkCardGrid } from "@/components/sections/link-card-grid";
import { Section } from "@/components/sections/section";
import { routes } from "@/config/routes";
import { shopCopy as copy } from "@/content/en/shop";
import { getShopCategories, getShopItem } from "@/features/shop/queries";

const quantities = ["1", "2", "3", "4", "5"];

export async function generateStaticParams() {
  const categories = await getShopCategories();
  return categories.flatMap((category) =>
    category.items.map((item) => ({ category: category.slug, item: item.slug })),
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/shop/[category]/[item]">): Promise<Metadata> {
  const { category, item } = await params;
  const result = await getShopItem(category, item);
  return { title: result?.item.name };
}

export default async function ShopItemPage({
  params,
}: PageProps<"/shop/[category]/[item]">) {
  const { category: categorySlug, item: itemSlug } = await params;
  const result = await getShopItem(categorySlug, itemSlug);
  if (!result) notFound();
  const { category, item } = result;
  const related = category.items.filter((entry) => entry.slug !== item.slug);

  return (
    <>
      <Section>
        <div className="grid items-center gap-10 md:grid-cols-2">
          <Image
            src={item.image}
            alt=""
            width={640}
            height={400}
            loading="eager"
            className="w-full rounded-2xl"
          />
          <div className="flex flex-col gap-5">
            <h1 className="text-4xl font-bold tracking-tight">{item.name}</h1>
            <p className="text-xl font-semibold">{copy.pricePending}</p>
            <div className="grid max-w-sm grid-cols-2 gap-4">
              {item.sizes.length > 0 && (
                <FormField label={copy.size} options={item.sizes} />
              )}
              <FormField label={copy.quantity} options={quantities} />
            </div>
            <ButtonLink href={routes.public.login} className="self-start">
              {copy.addToCart}
            </ButtonLink>
          </div>
        </div>
      </Section>
      {related.length > 0 && (
        <Section title={copy.alsoLike} muted>
          <LinkCardGrid
            cards={related.map((item) => ({
            href: routes.public.shopItem(category.slug, item.slug),
            title: item.name,
            text: copy.pricePending,
            image: item.image,
          }))}
          />
        </Section>
      )}
    </>
  );
}
