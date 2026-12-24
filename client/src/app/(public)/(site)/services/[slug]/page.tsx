import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ButtonLink } from "@/components/sections/button-link";
import { LinkCardGrid } from "@/components/sections/link-card-grid";
import { PageHero } from "@/components/sections/page-hero";
import { ProcessSteps } from "@/components/sections/process-steps";
import { Section } from "@/components/sections/section";
import { routes } from "@/config/routes";
import { catalogueCopy as copy } from "@/content/en/catalogue";
import { getService, getServiceGroups } from "@/features/catalogue/queries";
import { QuoteSection } from "@/features/enquiries/components/quote-section";

export async function generateStaticParams() {
  const groups = await getServiceGroups();
  return groups.flatMap((group) =>
    group.entries.map((entry) => ({ slug: entry.slug })),
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/services/[slug]">): Promise<Metadata> {
  const service = await getService((await params).slug);
  return { title: service?.entry.name };
}

export default async function ServicePage({
  params,
}: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) notFound();

  return (
    <>
      <PageHero
        title={service.entry.name}
        text={service.entry.summary}
        image={service.entry.image}
      >
        <ButtonLink href="#quote">{copy.getQuote}</ButtonLink>
      </PageHero>
      <ProcessSteps />
      <QuoteSection />
      {service.related.length > 0 && (
        <Section title={copy.relatedServices}>
          <LinkCardGrid
            cards={service.related.map((entry) => ({
            href: routes.public.service(entry.slug),
            title: entry.name,
            text: entry.summary,
            image: entry.image,
          }))}
          />
        </Section>
      )}
    </>
  );
}
