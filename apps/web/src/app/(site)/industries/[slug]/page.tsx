import { Button } from "@goplay/ui/components/button";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { CardGrid, ProjectCard } from "@/components/site/cards";
import { CtaBand } from "@/components/site/cta-band";
import { MediaImage } from "@/components/site/media-image";
import { PageHero, PageHeroSkeleton } from "@/components/site/page-hero";
import { Section, SectionHeading } from "@/components/site/section";
import { Paragraphs } from "@/components/site/text";
import { getIndustry } from "@/lib/public-api";
import { redirectOrNotFound } from "@/lib/redirects";
import { seoMetadata } from "@/lib/seo";
import { quoteHref } from "@/lib/site";

type Props = PageProps<"/industries/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const industry = await getIndustry(slug);
  if (!industry) return redirectOrNotFound(`/industries/${slug}`);
  return seoMetadata({
    seo: industry.seo,
    title: industry.name,
    description: industry.summary,
    path: `/industries/${slug}`,
  });
}

async function Industry({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const industry = await getIndustry(slug);
  if (!industry) return redirectOrNotFound(`/industries/${slug}`);
  const quote = quoteHref({ interest: industry.name });
  return (
    <>
      <PageHero
        crumbs={[{ href: "/industries", label: "Industries" }, { label: industry.name }]}
        eyebrow="Industries we serve"
        title={industry.name}
        intro={industry.summary}
      >
        <Button asChild size="lg">
          <Link href={quote}>Get a quote</Link>
        </Button>
      </PageHero>
      <Section>
        <div className="grid items-start gap-10 md:grid-cols-2">
          <div>
            <h2 className="mb-4 text-2xl font-bold text-ink">What these spaces need</h2>
            {industry.needs ? (
              <Paragraphs text={industry.needs} />
            ) : (
              <p className="text-slate-brand">
                TODO(content): needs of {industry.name.toLowerCase()}.
              </p>
            )}
          </div>
          <MediaImage media={industry.image} alt={industry.name} className="aspect-[4/3]" />
        </div>
      </Section>
      {industry.projects.length > 0 && (
        <Section tone="paper">
          <SectionHeading
            title="Projects"
            link={{ href: `/projects?industry=${slug}`, label: "All projects" }}
          />
          <CardGrid>
            {industry.projects.map((p) => (
              <ProjectCard key={p.slug} item={p} />
            ))}
          </CardGrid>
        </Section>
      )}
      <CtaBand href={quote} />
    </>
  );
}

export default function IndustryPage({ params }: Props) {
  return (
    <Suspense fallback={<PageHeroSkeleton />}>
      <Industry params={params} />
    </Suspense>
  );
}
