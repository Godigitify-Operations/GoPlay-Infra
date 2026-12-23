import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { TestimonialsSection } from "@/components/sections/site-content";
import { CardGrid, ProjectCard } from "@/components/sections/cards";
import { CtaBand } from "@/components/sections/cta-band";
import { MediaImage } from "@/components/sections/media-image";
import { PageHero, PageHeroSkeleton } from "@/components/sections/page-hero";
import { Section, SectionHeading } from "@/components/layout/section";
import { Paragraphs } from "@/components/sections/text";
import { getIndustry } from "@/lib/api/public";
import { redirectOrNotFound } from "@/lib/redirects";
import { seoMetadata } from "@/lib/seo";
import { quoteHref } from "@/lib/site";

type Props = PageProps<"/industries/[industry]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { industry: slug } = await params;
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
  const { industry: slug } = await params;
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
      {industry.packages.length > 0 && (
        <Section tone="paper">
          <SectionHeading
            eyebrow="Packages"
            title={`Packages for ${industry.name.toLowerCase()}`}
            intro="Starting points we adapt to your site. Ask for a quote with your space and budget."
          />
          <div data-reveal="stagger" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {industry.packages.map((p) => (
              <div
                key={p.name}
                className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white"
              >
                {p.image && (
                  <MediaImage
                    media={p.image}
                    alt={p.name}
                    className="aspect-[16/10] rounded-none"
                  />
                )}
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-xl font-semibold text-ink">{p.name}</h3>
                  {p.summary && <p className="mt-2 text-slate-brand">{p.summary}</p>}
                  {p.items.length > 0 && (
                    <ul className="mt-4 space-y-2 text-sm text-ink">
                      {p.items.map((item) => (
                        <li key={item} className="flex gap-2">
                          <Check className="mt-0.5 size-4 shrink-0 text-brand-blue" aria-hidden />
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                  <Button asChild variant="outline" className="mt-6 self-start">
                    <Link href={quoteHref({ interest: `${industry.name}: ${p.name}` })}>
                      Ask about this package
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}
      {industry.projects.length > 0 && (
        <Section tone={industry.packages.length > 0 ? "white" : "paper"}>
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
      <TestimonialsSection
        items={industry.testimonials}
        tone={industry.packages.length > 0 === industry.projects.length > 0 ? "paper" : "white"}
      />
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
