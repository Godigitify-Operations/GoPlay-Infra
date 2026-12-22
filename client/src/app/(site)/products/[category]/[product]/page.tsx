import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { CardGrid, ProductCard, ProjectCard, ServiceCard } from "@/components/sections/cards";
import { CtaBand } from "@/components/sections/cta-band";
import { Gallery } from "@/components/sections/gallery";
import { PageHeroSkeleton } from "@/components/sections/page-hero";
import { Container, Section, SectionHeading } from "@/components/layout/section";
import { Paragraphs } from "@/components/sections/text";
import { getProduct } from "@/lib/api/public";
import { redirectOrNotFound } from "@/lib/redirects";
import { seoMetadata } from "@/lib/seo";
import { quoteHref } from "@/lib/site";

type Props = PageProps<"/products/[category]/[product]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, product: slug } = await params;
  const product = await getProduct(category, slug);
  if (!product) return redirectOrNotFound(`/products/${category}/${slug}`);
  return seoMetadata({
    seo: product.seo,
    title: `${product.name} · ${product.category.name}`,
    description: product.description,
    path: `/products/${category}/${slug}`,
  });
}

function formatBytes(bytes: number) {
  return bytes > 1_000_000
    ? `${(bytes / 1_000_000).toFixed(1)} MB`
    : `${Math.ceil(bytes / 1000)} KB`;
}

async function Product({ params }: Pick<Props, "params">) {
  const { category, product: slug } = await params;
  const product = await getProduct(category, slug);
  if (!product) return redirectOrNotFound(`/products/${category}/${slug}`);
  const quote = quoteHref({ product: `${category}/${slug}` });

  return (
    <>
      <div className="bg-white py-10 sm:py-14">
        <Container>
          <Breadcrumbs
            items={[
              { href: "/products", label: "Products" },
              { href: `/products/${category}`, label: product.category.name },
              { label: product.name },
            ]}
          />
          <div className="grid gap-10 lg:grid-cols-2">
            <Gallery items={product.gallery} alt={product.name} />
            <div>
              <p className="mb-3 text-xs font-bold tracking-widest text-brand-blue uppercase">
                {product.category.name}
              </p>
              <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                {product.name}
              </h1>
              <Paragraphs text={product.description} className="mt-5" />

              {product.variants.length > 0 && (
                <div className="mt-6">
                  <h2 className="mb-2 text-sm font-semibold text-ink">Options</h2>
                  <ul className="flex flex-wrap gap-2">
                    {product.variants.map((v) => (
                      <li
                        key={v}
                        className="rounded-full border border-line px-3 py-1 text-sm text-slate-brand"
                      >
                        {v}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-8 flex flex-wrap gap-3">
                {product.enquiry_enabled && (
                  <Button asChild size="lg">
                    <Link href={quote}>Get a quote</Link>
                  </Button>
                )}
                {product.datasheet && (
                  <Button asChild size="lg" variant="outline">
                    <a href={product.datasheet.url} target="_blank" rel="noopener noreferrer">
                      <Download /> Datasheet ({formatBytes(product.datasheet.size_bytes)})
                    </a>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </Container>
      </div>

      {product.specs.length > 0 && (
        <Section tone="paper">
          <SectionHeading title="Specifications" />
          <dl className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
            {product.specs.map((row) => (
              <div key={row.label} className="grid gap-1 px-5 py-3 sm:grid-cols-3">
                <dt className="font-medium text-ink">{row.label}</dt>
                <dd className="text-slate-brand sm:col-span-2">{row.value}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      {product.services.length > 0 && (
        <Section>
          <SectionHeading title="Installed as part of" />
          <CardGrid cols={4}>
            {product.services.map((s) => (
              <ServiceCard key={s.slug} item={s} />
            ))}
          </CardGrid>
        </Section>
      )}

      {product.projects.length > 0 && (
        <Section tone="paper">
          <SectionHeading
            title="Where we have used it"
            link={{ href: "/projects", label: "All projects" }}
          />
          <CardGrid>
            {product.projects.map((p) => (
              <ProjectCard key={p.slug} item={p} />
            ))}
          </CardGrid>
        </Section>
      )}

      {product.related.length > 0 && (
        <Section>
          <SectionHeading title={`More in ${product.category.name}`} />
          <CardGrid cols={4}>
            {product.related.map((p) => (
              <ProductCard key={p.slug} item={p} />
            ))}
          </CardGrid>
        </Section>
      )}

      {product.enquiry_enabled && <CtaBand title={`Interested in ${product.name}?`} href={quote} />}
    </>
  );
}

export default function ProductPage({ params }: Props) {
  return (
    <Suspense fallback={<PageHeroSkeleton />}>
      <Product params={params} />
    </Suspense>
  );
}
