import { Button } from "@/components/ui/button";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import {
  CertificationsSection,
  ClientLogos,
  StatsStrip,
  TestimonialsSection,
} from "@/components/sections/site-content";
import { WhyUs } from "@/components/sections/why-us";
import { Hero3D } from "@/components/webgl/hero-3d";
import {
  CardGrid,
  CardGridSkeleton,
  IndustryCard,
  ProjectCard,
  ServiceCard,
} from "@/components/sections/cards";
import { CtaBand } from "@/components/sections/cta-band";
import { MediaImage } from "@/components/sections/media-image";
import { Container, Eyebrow, Section, SectionHeading } from "@/components/layout/section";
import { getHome, getHomeSections, getSite } from "@/lib/api/public";

export const metadata: Metadata = {
  title: { absolute: "GoPlay Infra · Playgrounds, sports surfaces, courts and open gyms" },
  // TODO(content): final home meta description from the CRD.
  description:
    "Playgrounds, sports flooring, turf, courts and open gyms for schools, societies, academies and public spaces, from design to installation.",
};

function Hero() {
  return (
    <div className="bg-paper">
      <Container className="grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-2">
        <div>
          <Eyebrow>Play · Sport · Fitness</Eyebrow>
          <h1 className="text-4xl font-bold tracking-tight text-ink sm:text-6xl lg:text-h1">
            Spaces built for play. Engineered for sport.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-slate-brand">
            Playgrounds, sports flooring, turf, courts and open gyms for schools, societies,
            academies and public spaces, from design to installation.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/quote">Get a quote</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/services">Explore services</Link>
            </Button>
          </div>
        </div>
        {/* 3D court scene on capable desktops; the photo or shapes everywhere else. */}
        <Suspense fallback={<HeroShapes />}>
          <HeroVisual />
        </Suspense>
      </Container>
    </div>
  );
}

function HeroShapes() {
  return (
    <div aria-hidden className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-brand-blue">
      <div className="absolute -top-10 -left-10 size-48 rounded-full bg-brand-green/80" />
      <div className="absolute right-10 bottom-10 size-32 rounded-full bg-brand-yellow" />
      <div className="absolute top-1/3 right-1/4 size-20 rounded-full bg-brand-red" />
      <div className="absolute inset-x-8 bottom-8 h-2 rounded bg-white/30" />
    </div>
  );
}

/**
 * 3D scene where the device can run it; underneath and everywhere else, the home
 * hero photo from Admin > Settings, or the brand shapes until there is one.
 */
async function HeroVisual() {
  const sections = await getHomeSections().catch(() => null);
  const photo = sections?.hero_image?.type === "image" ? sections.hero_image : null;
  return (
    <Hero3D>
      {photo ? (
        <MediaImage
          media={photo}
          alt="A GoPlay Infra playground and sports court"
          className="aspect-[4/3] rounded-3xl"
          sizes="(min-width: 1024px) 50vw, 100vw"
          priority
        />
      ) : (
        <HeroShapes />
      )}
    </Hero3D>
  );
}

async function Stats() {
  return <StatsStrip site={await getSite().catch(() => null)} />;
}

async function TrustedBy() {
  const sections = await getHomeSections().catch(() => null);
  return <ClientLogos items={sections?.clients ?? []} />;
}

/** Sports grid, testimonials and certifications from Admin > Site. */
async function HomeSiteSections() {
  const sections = await getHomeSections().catch(() => null);
  if (!sections) return null;
  return (
    <>
      {sections.sports.length > 0 && (
        <Section>
          <SectionHeading
            eyebrow="Sports we build for"
            title="Courts, turf and tracks for every game"
            link={{ href: "/products", label: "All products" }}
          />
          <ul
            data-reveal="stagger"
            className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6"
          >
            {sections.sports.map((sport) => {
              const card = (
                <>
                  <MediaImage
                    media={sport.image}
                    alt={sport.name}
                    className="aspect-square"
                    sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 50vw"
                  />
                  <span className="mt-2 block font-semibold text-ink group-hover:text-brand-blue">
                    {sport.name}
                  </span>
                </>
              );
              return (
                <li key={sport.name}>
                  {sport.category_slug ? (
                    <Link href={`/products/${sport.category_slug}`} className="group block">
                      {card}
                    </Link>
                  ) : (
                    card
                  )}
                </li>
              );
            })}
          </ul>
        </Section>
      )}
      <TestimonialsSection items={sections.testimonials} />
      <CertificationsSection items={sections.certifications} />
    </>
  );
}

async function HomeCatalogue() {
  const home = await getHome();
  return (
    <>
      <Section>
        <SectionHeading
          eyebrow="Products"
          title={`Turf, courts, equipment and gear for ${home.product_count} sports and play needs`}
          link={{ href: "/products", label: "All products" }}
        />
        <div data-reveal="stagger" className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {home.categories.map((group) => (
            <div key={group.value} className="rounded-2xl border border-line p-6">
              <h3 className="mb-3 text-xs font-semibold tracking-widest text-slate-brand uppercase">
                {group.label}
              </h3>
              <ul className="flex flex-wrap gap-2">
                {group.items.map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/products/${c.slug}`}
                      className="inline-block rounded-full border border-line px-3 py-1.5 text-sm text-ink hover:border-brand-blue hover:text-brand-blue"
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="paper">
        <SectionHeading
          eyebrow="Our services"
          title="We design, supply and install"
          intro={`${home.service_count} services across play, sports, fitness and spaces.`}
          link={{ href: "/services", label: "All services" }}
        />
        <CardGrid cols={4}>
          {home.services
            .flatMap((g) => g.items)
            .slice(0, 8)
            .map((s) => (
              <ServiceCard key={s.slug} item={s} />
            ))}
        </CardGrid>
      </Section>

      {home.featured_projects.length > 0 && (
        <Section>
          <SectionHeading
            eyebrow="Our projects"
            title="Recent work"
            link={{ href: "/projects", label: "All projects" }}
          />
          <CardGrid>
            {home.featured_projects.map((p) => (
              <ProjectCard key={p.slug} item={p} />
            ))}
          </CardGrid>
        </Section>
      )}

      {home.industries.length > 0 && (
        <Section tone={home.featured_projects.length > 0 ? "paper" : "white"}>
          <SectionHeading
            eyebrow="Industries we serve"
            title="Built for the people who run the space"
            link={{ href: "/industries", label: "All industries" }}
          />
          <div data-reveal="stagger" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {home.industries.map((i) => (
              <IndustryCard key={i.slug} item={i} />
            ))}
          </div>
        </Section>
      )}
    </>
  );
}

export default function HomePage() {
  return (
    <>
      <Hero />
      <Suspense fallback={null}>
        <Stats />
      </Suspense>
      {/* Client logos show only once added in Admin > Site, with the client's permission. */}
      <Suspense fallback={null}>
        <TrustedBy />
      </Suspense>
      <Suspense
        fallback={
          <Section>
            <CardGridSkeleton />
          </Section>
        }
      >
        <HomeCatalogue />
      </Suspense>
      <Suspense fallback={null}>
        <HomeSiteSections />
      </Suspense>
      <WhyUs />
      <CtaBand />
    </>
  );
}
