import { Button } from "@/components/ui/button";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { TestimonialsSection, VideoBlock } from "@/components/sections/site-content";
import { CardGrid, ServiceCard } from "@/components/sections/cards";
import { CtaBand } from "@/components/sections/cta-band";
import { Gallery } from "@/components/sections/gallery";
import { MediaImage } from "@/components/sections/media-image";
import { PageHero, PageHeroSkeleton } from "@/components/sections/page-hero";
import { Section, SectionHeading } from "@/components/layout/section";
import { Paragraphs } from "@/components/sections/text";
import { getProject } from "@/lib/api/public";
import { redirectOrNotFound } from "@/lib/redirects";
import { seoMetadata } from "@/lib/seo";
import { quoteHref } from "@/lib/site";

type Props = PageProps<"/projects/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return redirectOrNotFound(`/projects/${slug}`);
  return seoMetadata({
    seo: project.seo,
    title: project.title,
    description: project.scope,
    path: `/projects/${slug}`,
  });
}

async function Project({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return redirectOrNotFound(`/projects/${slug}`);
  const facts = [
    { label: "Client", value: project.client_name },
    { label: "Location", value: project.location },
    { label: "Year", value: project.year ? String(project.year) : null },
    { label: "Industry", value: project.industry_link?.name ?? project.industry },
    {
      label: "Area",
      value: project.area_sqft ? `${project.area_sqft.toLocaleString("en-IN")} sq ft` : null,
    },
    { label: "Duration", value: project.duration },
  ].filter((f): f is { label: string; value: string } => Boolean(f.value));
  const after = project.gallery.find((m) => m.type === "image");
  const quote = quoteHref({ interest: `A project like ${project.title}` });

  return (
    <>
      <PageHero
        crumbs={[{ href: "/projects", label: "Projects" }, { label: project.title }]}
        eyebrow="Project"
        title={project.title}
      />
      <Section>
        <div className="grid gap-10 lg:grid-cols-[3fr_2fr]">
          <Gallery items={project.gallery} alt={project.title} />
          <div className="space-y-8">
            {facts.length > 0 && (
              <dl className="grid grid-cols-2 gap-4 rounded-2xl bg-paper p-6">
                {facts.map((f) => (
                  <div key={f.label}>
                    <dt className="text-xs font-semibold tracking-wider text-slate-brand uppercase">
                      {f.label}
                    </dt>
                    <dd className="mt-1 font-medium text-ink">
                      {f.label === "Industry" && project.industry_link ? (
                        <Link
                          href={`/industries/${project.industry_link.slug}`}
                          className="hover:text-brand-blue"
                        >
                          {f.value}
                        </Link>
                      ) : (
                        f.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            {project.scope && (
              <div>
                <h2 className="mb-3 text-lg font-semibold text-ink">Scope of work</h2>
                <Paragraphs text={project.scope} />
              </div>
            )}
            {project.sports.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {project.sports.map((s) => (
                  <li key={s.slug}>
                    <Link
                      href={`/products/${s.slug}`}
                      className="inline-block rounded-full border border-line px-3 py-1 text-sm hover:border-brand-blue"
                    >
                      {s.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <Button asChild size="lg">
              <Link href={quote}>Plan a similar project</Link>
            </Button>
          </div>
        </div>
      </Section>
      {project.before_image && after && (
        <Section tone="paper">
          <SectionHeading eyebrow="Before and after" title="What changed" />
          <div className="grid gap-6 md:grid-cols-2">
            {[
              { label: "Before", media: project.before_image },
              { label: "After", media: after },
            ].map((x) => (
              <figure key={x.label}>
                <MediaImage
                  media={x.media}
                  alt={`${project.title}, ${x.label.toLowerCase()}`}
                  className="aspect-[4/3]"
                  sizes="(min-width: 768px) 50vw, 100vw"
                />
                <figcaption className="mt-3 text-sm font-semibold tracking-wider text-slate-brand uppercase">
                  {x.label}
                </figcaption>
              </figure>
            ))}
          </div>
        </Section>
      )}
      {(project.video || project.video_url) && (
        <Section>
          <SectionHeading eyebrow="Watch" title="The finished site" />
          <div className="max-w-4xl">
            <VideoBlock
              video={project.video}
              url={project.video_url}
              title={`${project.title} video`}
            />
          </div>
        </Section>
      )}
      <TestimonialsSection items={project.testimonials} tone="white" title="What the client says" />
      {project.services.length > 0 && (
        <Section tone="paper">
          <SectionHeading title="Related services" />
          <CardGrid cols={4}>
            {project.services.map((s) => (
              <ServiceCard key={s.slug} item={s} />
            ))}
          </CardGrid>
        </Section>
      )}
      <CtaBand href={quote} />
    </>
  );
}

export default function ProjectPage({ params }: Props) {
  return (
    <Suspense fallback={<PageHeroSkeleton />}>
      <Project params={params} />
    </Suspense>
  );
}
