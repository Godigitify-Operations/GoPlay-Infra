import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import { PageHero, PageHeroSkeleton } from "@/components/sections/page-hero";
import { Section } from "@/components/layout/section";
import { Paragraphs } from "@/components/sections/text";
import { getPage } from "@/lib/api/public";
import { seoMetadata } from "@/lib/seo";

/** Metadata for an editable page (Admin > Pages). */
export async function contentMetadata(slug: string): Promise<Metadata> {
  const page = await getPage(slug);
  if (!page) notFound();
  const firstText = page.blocks.find((b) => b.body)?.body;
  return seoMetadata({
    seo: page.seo,
    title: page.title,
    description: firstText,
    path: `/${slug}`,
  });
}

async function Body({ slug, crumb, after }: { slug: string; crumb: string; after?: ReactNode }) {
  const page = await getPage(slug);
  if (!page) notFound();
  return (
    <>
      <PageHero crumbs={[{ label: crumb }]} title={page.title} />
      <Section>
        <article className="max-w-3xl space-y-10">
          {page.blocks.map((block, i) => (
            <section key={i}>
              {block.heading && (
                <h2 className="mb-3 text-2xl font-bold tracking-tight text-ink">{block.heading}</h2>
              )}
              <Paragraphs text={block.body} />
            </section>
          ))}
        </article>
        <p className="mt-12 text-sm text-slate-brand">
          Last updated{" "}
          {new Date(page.updated_at).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
      </Section>
      {after}
    </>
  );
}

export function ContentPage(props: { slug: string; crumb: string; after?: ReactNode }) {
  return (
    <Suspense fallback={<PageHeroSkeleton />}>
      <Body {...props} />
    </Suspense>
  );
}
