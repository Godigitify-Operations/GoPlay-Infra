import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CertificationsSection, PhotoGrid, StatsStrip } from "@/components/sections/site-content";
import { OurProcess } from "@/components/sections/why-us";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { contentMetadata } from "@/components/sections/content-page";
import { CtaBand } from "@/components/sections/cta-band";
import { MediaImage } from "@/components/sections/media-image";
import { PageHeroSkeleton } from "@/components/sections/page-hero";
import { Container, Eyebrow, Section, SectionHeading } from "@/components/layout/section";
import { Paragraphs } from "@/components/sections/text";
import { getAbout, getPage, getSite } from "@/lib/api/public";
import { BRAND_FOUNDATION } from "@/lib/site";

export const generateMetadata = () => contentMetadata("about");

async function About() {
  const [page, about, site] = await Promise.all([
    getPage("about"),
    getAbout(),
    getSite().catch(() => null),
  ]);
  if (!page) notFound();
  const leaders = about.leaders;
  // Sections after vision and mission alternate white and grey, counting only those shown.
  const shown = {
    milestones: about.milestones.length > 0,
    leaders: leaders.length > 0,
    team: about.team_photos.length > 0,
    office: about.office_photos.length > 0,
    certifications: about.certifications.length > 0,
    process: true,
  };
  const order = Object.keys(shown) as (keyof typeof shown)[];
  const tone = (key: keyof typeof shown): "white" | "paper" =>
    order.slice(0, order.indexOf(key)).filter((k) => shown[k]).length % 2 ? "paper" : "white";
  return (
    <>
      <div className="border-b border-line bg-paper">
        <Container className="grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-2">
          <div>
            <Breadcrumbs items={[{ label: "About" }]} />
            <Eyebrow>About us</Eyebrow>
            <h1 className="text-4xl font-bold tracking-tight text-ink sm:text-5xl lg:text-h1">
              {page.title}
            </h1>
            <p className="mt-4 max-w-xl text-lg text-slate-brand">
              {about.intro ?? BRAND_FOUNDATION.whoWeAre}
            </p>
          </div>
          {about.hero_image && (
            <MediaImage
              media={about.hero_image}
              alt="The GoPlay Infra team at work"
              className="aspect-[4/3] rounded-3xl"
              sizes="(min-width: 1024px) 50vw, 100vw"
              priority
            />
          )}
        </Container>
      </div>

      <StatsStrip site={site} />

      {page.blocks.length > 0 && (
        <Section>
          <article className="max-w-3xl space-y-10">
            {page.blocks.map((block, i) => (
              <section key={i}>
                {block.heading && (
                  <h2 className="mb-3 text-2xl font-bold tracking-tight text-ink">
                    {block.heading}
                  </h2>
                )}
                <Paragraphs text={block.body} />
              </section>
            ))}
          </article>
        </Section>
      )}

      <Section tone="paper">
        <div data-reveal="stagger" className="grid gap-6 md:grid-cols-2">
          {[
            { label: "Our vision", text: about.vision ?? BRAND_FOUNDATION.vision },
            { label: "Our mission", text: about.mission ?? BRAND_FOUNDATION.mission },
          ].map((b) => (
            <div key={b.label} className="rounded-2xl border border-line bg-white p-8">
              <Eyebrow>{b.label}</Eyebrow>
              <p className="text-h3 leading-snug font-semibold text-ink">{b.text}</p>
            </div>
          ))}
        </div>
        <h2 className="mt-14 mb-6 text-h3 font-semibold text-ink">Our values</h2>
        <ul data-reveal="stagger" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BRAND_FOUNDATION.values.map((v, i) => (
            <li
              key={v}
              className={`rounded-xl border-t-4 bg-white p-5 text-lg font-semibold text-ink ${VALUE_TONES[i % 4]}`}
            >
              {v}
            </li>
          ))}
        </ul>
      </Section>

      {shown.milestones && (
        <Section tone={tone("milestones")}>
          <SectionHeading eyebrow="Our journey" title="Milestones" />
          <ol data-reveal="stagger" className="relative space-y-10 border-l-2 border-line pl-8">
            {about.milestones.map((m) => (
              <li key={`${m.year}-${m.title}`} className="relative">
                <span
                  aria-hidden
                  className="absolute top-1.5 -left-[41px] size-4 rounded-full border-4 border-white bg-brand-blue"
                />
                <p className="text-sm font-bold text-brand-blue">{m.year}</p>
                <h3 className="text-xl font-semibold text-ink">{m.title}</h3>
                {m.text && <p className="mt-1 max-w-2xl text-slate-brand">{m.text}</p>}
                {m.image && (
                  <MediaImage
                    media={m.image}
                    alt={m.title}
                    className="mt-4 aspect-[16/9] max-w-md"
                    sizes="448px"
                  />
                )}
              </li>
            ))}
          </ol>
        </Section>
      )}

      {shown.leaders && (
        <Section tone={tone("leaders")}>
          <SectionHeading eyebrow="Leadership" title="The people behind GoPlay Infra" />
          <ul data-reveal="stagger" className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {leaders.map((l) => (
              <li key={l.name}>
                <MediaImage
                  media={l.photo}
                  alt={l.name}
                  className="aspect-square border border-line bg-white"
                  sizes="(min-width: 1024px) 25vw, 50vw"
                />
                <p className="mt-4 text-lg font-semibold text-ink">{l.name}</p>
                <p className="text-sm text-brand-blue">{l.role}</p>
                {l.bio && <p className="mt-2 text-sm text-slate-brand">{l.bio}</p>}
                {l.linkedin_url && (
                  <a
                    href={l.linkedin_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-block text-sm font-semibold text-brand-blue hover:underline"
                  >
                    LinkedIn
                  </a>
                )}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {shown.team && (
        <Section tone={tone("team")}>
          <SectionHeading eyebrow="Our team" title="On site, across India" />
          <PhotoGrid items={about.team_photos} alt="GoPlay Infra team" />
        </Section>
      )}

      {about.office_photos.length > 0 && (
        <Section tone={tone("office")}>
          <SectionHeading eyebrow="Our office" title="Where the work is planned" />
          <PhotoGrid items={about.office_photos} alt="GoPlay Infra office" />
        </Section>
      )}

      <CertificationsSection items={about.certifications} tone={tone("certifications")} />

      <Section tone={tone("process")} id="process">
        <OurProcess />
      </Section>
      <CtaBand />
    </>
  );
}

const VALUE_TONES = [
  "border-t-brand-blue",
  "border-t-brand-green",
  "border-t-brand-red",
  "border-t-brand-yellow",
] as const;

export default function AboutPage() {
  return (
    <Suspense fallback={<PageHeroSkeleton />}>
      <About />
    </Suspense>
  );
}
