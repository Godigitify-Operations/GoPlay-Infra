import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { CardGrid, CardGridSkeleton, EmptyState, ProductCard } from "@/components/sections/cards";
import { CtaBand } from "@/components/sections/cta-band";
import { FaqList } from "@/components/sections/faq-list";
import { PageHero, PageHeroSkeleton } from "@/components/sections/page-hero";
import { Section, SectionHeading } from "@/components/layout/section";
import { getCategory } from "@/lib/api/public";
import { redirectOrNotFound } from "@/lib/redirects";
import { seoMetadata } from "@/lib/seo";
import { quoteHref } from "@/lib/site";

export async function generateMetadata({
  params,
}: PageProps<"/products/[category]">): Promise<Metadata> {
  const { category: slug } = await params;
  const category = await getCategory(slug);
  if (!category) return redirectOrNotFound(`/products/${slug}`);
  return seoMetadata({
    seo: category.seo,
    title: category.name,
    description: category.summary,
    path: `/products/${slug}`,
  });
}

async function Category({ params }: Pick<PageProps<"/products/[category]">, "params">) {
  const { category: slug } = await params;
  const category = await getCategory(slug);
  if (!category) return redirectOrNotFound(`/products/${slug}`);
  const quote = quoteHref({ interest: category.name });

  return (
    <>
      <PageHero
        crumbs={[{ href: "/products", label: "Products" }, { label: category.name }]}
        eyebrow={category.group_label}
        title={category.name}
        intro={category.summary}
      >
        <Button asChild size="lg">
          <Link href={quote}>Get a quote</Link>
        </Button>
        {category.catalogue && (
          <Button asChild size="lg" variant="outline">
            <a href={category.catalogue.url} target="_blank" rel="noreferrer">
              <Download aria-hidden />
              Download catalogue
            </a>
          </Button>
        )}
      </PageHero>

      <Section>
        {category.products.length > 0 ? (
          <CardGrid cols={4}>
            {category.products.map((p) => (
              <ProductCard key={p.slug} item={p} />
            ))}
          </CardGrid>
        ) : (
          <EmptyState>
            Products for {category.name} are being added.{" "}
            <Link href={quote} className="font-semibold text-brand-blue underline">
              Ask us for a quote
            </Link>{" "}
            and we will share options for your site.
          </EmptyState>
        )}
      </Section>

      {category.faqs.length > 0 && (
        <Section tone="paper">
          <SectionHeading title={`${category.name}: questions`} />
          <FaqList faqs={category.faqs} />
        </Section>
      )}

      <CtaBand title={`Planning a ${category.name.toLowerCase()} project?`} href={quote} />
    </>
  );
}

export default function CategoryPage({ params }: PageProps<"/products/[category]">) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeroSkeleton />
          <Section>
            <CardGridSkeleton count={8} />
          </Section>
        </>
      }
    >
      <Category params={params} />
    </Suspense>
  );
}
