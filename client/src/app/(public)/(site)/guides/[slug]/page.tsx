import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LuArrowLeft, LuArrowRight } from "react-icons/lu";

import { fieldNotesData, fieldNotesMeta } from "@/content/home";

export async function generateStaticParams() {
  return fieldNotesData
    .filter((g) => g.published)
    .map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = fieldNotesData.find((g) => g.slug === slug && g.published);
  if (!guide) return { title: "Guide not found" };
  return {
    title: guide.title,
    description: guide.excerpt,
    alternates: { canonical: `/guides/${guide.slug}` },
  };
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = fieldNotesData.find((g) => g.slug === slug && g.published);
  if (!guide) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.excerpt,
    author: { "@type": "Organization", name: fieldNotesMeta.byline },
    image: guide.cover,
  };

  return (
    <article className="mx-auto max-w-[820px] px-5 py-12 md:px-8 lg:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Link
        href="/guides"
        className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#0033B8] hover:underline"
      >
        <LuArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>All guides</span>
      </Link>

      <header className="mt-6">
        <p className="text-[12px] font-bold tracking-[0.12em] text-[#0033B8] uppercase">
          {guide.categoryLabel} · {guide.minutes} min read
        </p>
        <h1 className="mt-2 text-[32px] leading-[1.12] font-bold tracking-[-0.03em] text-[#142438] md:text-[44px]">
          {guide.title}
        </h1>
        <p className="mt-3 text-[18px] leading-[1.55] text-[#4A5B73]">
          {guide.excerpt}
        </p>
        <p className="mt-4 text-[13.5px] font-medium text-[#4A5B73]">
          By {fieldNotesMeta.byline}
        </p>
      </header>

      <div className="mt-7 overflow-hidden rounded-[22px] bg-[#E6EDF5]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={guide.cover}
          alt={guide.title}
          className="aspect-[16/9] w-full object-cover"
        />
      </div>

      {/* TODO(content): replace with full MDX / CMS article body written by the GoPlay site team. */}
      <div className="mt-8 rounded-[18px] border border-dashed border-[#CBD5E1] bg-[#F5F7FA] p-6 text-[16px] leading-[1.65] text-[#4A5B73]">
        Full guide content is being prepared by the GoPlay site team. Need help
        with your site right now? Book a free site visit and we will walk you
        through the options on your plot.
      </div>

      <div className="mt-8">
        <Link
          href="/contact?type=site-visit"
          className="inline-flex h-11 items-center gap-2 rounded-[12px] bg-[#0033B8] px-5 text-[14.5px] font-semibold text-white hover:bg-[#002892]"
        >
          <span>Book a free site visit</span>
          <LuArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
