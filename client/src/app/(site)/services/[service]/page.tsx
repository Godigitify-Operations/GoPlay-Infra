import { Button } from "@/components/ui/button";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { DownloadCard, PhotoGrid, VideoBlock } from "@/components/sections/site-content";
import { CardGrid, ProductCard, ProjectCard } from "@/components/sections/cards";
import { CtaBand } from "@/components/sections/cta-band";
import { FaqList } from "@/components/sections/faq-list";
import { Gallery } from "@/components/sections/gallery";
import { PageHero, PageHeroSkeleton } from "@/components/sections/page-hero";
import { Section, SectionHeading } from "@/components/layout/section";
import { Paragraphs } from "@/components/sections/text";
import { getService } from "@/lib/api/public";
import { redirectOrNotFound } from "@/lib/redirects";
import { seoMetadata } from "@/lib/seo";
import { quoteHref } from "@/lib/site";

type Props = PageProps<"/services/[service]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { service: slug } = await params;
  const service = await getService(slug);
  if (!service) return redirectOrNotFound(`/services/${slug}`);
  return seoMetadata({
    seo: service.seo,
    title: service.name,
    description: service.summary ?? service.intro,
    path: `/services/${slug}`,
  });
}

async function Service({ params }: Pick<Props, "params">) {
  const { service: slug } = await params;
  const service = await getService(slug);
  if (!service) return redirectOrNotFound(`/services/${slug}`);
  const quote = quoteHref({ service: slug });

  return (
    <>
      <PageHero
        crumbs={[{ href: "/services", label: "Services" }, { label: service.name }]}
        eyebrow={service.group_label}
        title={service.name}
        intro={service.summary}
      >
        <Button asChild size="lg">
          <Link href={quote}>Get a quote</Link>
        </Button>
      </PageHero>

      <Section>
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            {service.intro ? (
              <Paragraphs text={service.intro} className="text-lg" />
            ) : (
              <p className="text-slate-brand">TODO(content): introduction for {service.name}.</p>
            )}
            {service.surface_options.length > 0 && (
              <div className="mt-8">
                <h2 className="mb-3 text-lg font-semibold text-ink">
                  Surface and material options
                </h2>
                <ul className="flex flex-wrap gap-2">
                  {service.surface_options.map((o) => (
                    <li key={o} className="rounded-full bg-paper px-3 py-1.5 text-sm text-ink">
                      {o}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {service.brochure && (
              <div className="mt-8 max-w-md">
                <DownloadCard
                  file={service.brochure}
                  title={`${service.name} brochure`}
                  text="Specifications, options and photos"
                />
              </div>
            )}
          </div>
          <Gallery items={service.gallery} alt={service.name} />
        </div>
      </Section>

      {service.applications.some((m) => m.type === "image") && (
        <Section tone="paper">
          <SectionHeading
            eyebrow="Applications"
            title="Where it works"
            intro={`${service.name} in schools, societies, academies and public spaces.`}
          />
          <PhotoGrid items={service.applications} alt={`${service.name} application`} />
        </Section>
      )}

      {(service.video || service.video_url) && (
        <Section>
          <SectionHeading eyebrow="Watch" title={`${service.name}, start to finish`} />
          <div className="max-w-4xl">
            <VideoBlock
              video={service.video}
              url={service.video_url}
              title={`${service.name} video`}
            />
          </div>
        </Section>
      )}

      {service.process.length > 0 && (
        <Section tone="paper">
          <SectionHeading title="How we deliver it" />
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {service.process.map((step, i) => (
              <li key={i} className="rounded-xl border border-line bg-white p-5">
                <span className="text-2xl font-bold text-brand-blue">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="mt-2 font-semibold text-ink">{step.title}</p>
                {step.text && <p className="mt-1 text-sm text-slate-brand">{step.text}</p>}
              </li>
            ))}
          </ol>
        </Section>
      )}

      {service.products.length > 0 && (
        <Section>
          <SectionHeading title="Products we use" />
          <CardGrid cols={4}>
            {service.products.map((p) => (
              <ProductCard key={`${p.category_slug}/${p.slug}`} item={p} />
            ))}
          </CardGrid>
        </Section>
      )}

      {service.projects.length > 0 && (
        <Section tone="paper">
          <SectionHeading title="Projects" link={{ href: "/projects", label: "All projects" }} />
          <CardGrid>
            {service.projects.map((p) => (
              <ProjectCard key={p.slug} item={p} />
            ))}
          </CardGrid>
        </Section>
      )}

      {service.faqs.length > 0 && (
        <Section>
          <SectionHeading title="Questions" />
          <FaqList faqs={service.faqs} />
        </Section>
      )}

      <CtaBand title={`Planning ${service.name.toLowerCase()}?`} href={quote} />
    </>
  );
}

export default function ServicePage({ params }: Props) {
  return (
    <Suspense fallback={<PageHeroSkeleton />}>
      <Service params={params} />
    </Suspense>
  );
}
