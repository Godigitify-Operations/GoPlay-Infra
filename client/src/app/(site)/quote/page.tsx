import type { Metadata } from "next";
import { Suspense } from "react";

import { EnquiryForm, type EnquiryAbout } from "@/components/forms/enquiry-form";
import { OurProcess } from "@/components/sections/why-us";
import { PageHero } from "@/components/sections/page-hero";
import { Section } from "@/components/layout/section";
import { getProduct, getService } from "@/lib/api/public";

export const metadata: Metadata = {
  title: "Get a quote",
  description: "Tell us about your site. We will share a design and quote.",
  alternates: { canonical: "/quote" },
};

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function one(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim();
}

/** Pre-fill from the page the visitor came from (?product=category/slug, ?service=slug, ?interest=text). */
async function Form({ searchParams }: Pick<PageProps<"/quote">, "searchParams">) {
  const sp = await searchParams;
  const productPath = one(sp.product);
  const serviceSlug = one(sp.service);
  const interest = one(sp.interest)?.slice(0, 120);

  let about: EnquiryAbout | null = null;
  const [category, slug] = productPath?.split("/") ?? [];
  if (category && slug && SLUG.test(category) && SLUG.test(slug)) {
    const product = await getProduct(category, slug).catch(() => null);
    if (product) about = { label: product.name, productSlug: `${category}/${slug}` };
  }
  if (!about && serviceSlug && SLUG.test(serviceSlug)) {
    const service = await getService(serviceSlug).catch(() => null);
    if (service) about = { label: service.name, serviceSlug };
  }
  return (
    <EnquiryForm
      type="quote"
      about={about}
      defaultMessage={!about && interest ? `I'm interested in: ${interest}\n\n` : undefined}
    />
  );
}

export default function QuotePage({ searchParams }: PageProps<"/quote">) {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Get a quote" }]}
        eyebrow="Get a quote"
        title="Tell us about your site"
        intro="Share a few details and our team will get back to you with a design and quote."
      />
      <Section>
        <div className="mx-auto max-w-3xl rounded-2xl border border-line p-6 sm:p-8">
          <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-paper" />}>
            <Form searchParams={searchParams} />
          </Suspense>
        </div>
      </Section>
      <Section tone="paper">
        <OurProcess />
      </Section>
    </>
  );
}
