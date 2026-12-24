import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ButtonLink } from "@/components/sections/button-link";
import { LinkCardGrid } from "@/components/sections/link-card-grid";
import { PageHero } from "@/components/sections/page-hero";
import { Section } from "@/components/sections/section";
import { routes } from "@/config/routes";
import { catalogueCopy as copy } from "@/content/en/catalogue";
import { getProduct, getProductGroups, getProductItems } from "@/features/catalogue/queries";
import { QuoteSection } from "@/features/enquiries/components/quote-section";

export async function generateStaticParams() {
  const groups = await getProductGroups();
  return groups.flatMap((group) =>
    group.entries.map((entry) => ({ slug: entry.slug })),
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  return { title: product?.entry.name };
}

export default async function ProductPage({
  params,
}: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const items = await getProductItems(slug);

  return (
    <>
      <PageHero
        title={product.entry.name}
        text={product.entry.summary}
        image={product.entry.image}
      >
        <ButtonLink href="#quote">{copy.getQuote}</ButtonLink>
      </PageHero>
      {items.length > 0 && (
        <Section title={copy.itemsTitle}>
          <LinkCardGrid
            cards={items.map((item) => ({
              href: routes.public.productItem(slug, item.slug),
              title: item.name,
              text: item.summary,
              image: item.image,
            }))}
          />
        </Section>
      )}
      <QuoteSection />
      <Section title={copy.relatedProducts}>
        <LinkCardGrid
          cards={product.related.map((entry) => ({
            href: routes.public.product(entry.slug),
            title: entry.name,
            text: entry.summary,
            image: entry.image,
          }))}
        />
      </Section>
    </>
  );
}
