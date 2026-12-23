import { ArrowRight, Check } from "lucide-react";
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
import { PlayScene } from "@/components/sections/play-scene";
import { MediaImage } from "@/components/sections/media-image";
import { Container, Section, SectionHeading } from "@/components/layout/section";
import { getHome, getHomeSections, getSite } from "@/lib/api/public";
import { BRAND_FOUNDATION, groupDot } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: { absolute: "GoPlay Infra · Playgrounds, sports surfaces, courts and open gyms" },
  // TODO(content): final home meta description from the CRD.
  description:
    "Playgrounds, sports flooring, turf, courts and open gyms for schools, societies, academies and public spaces, from design to installation.",
};

/**
 * Full-width hero (design: Home, desktop and mobile). Picture, best available first: the
 * photo from Admin > Settings; the 3D scene on capable desktops; the illustration.
 * Upright screens: picture on top, text below it. `wide` screens: side by side.
 */
function Hero() {
  return (
    <section className="relative isolate flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden bg-ink text-white lg:min-h-[min(calc(100svh-7.5rem),56rem)] wide:justify-center wide:bg-linear-to-r wide:from-ink wide:via-ink/80 wide:to-brand-blue">
      <Suspense fallback={<HeroDrawing />}>
        <HeroPicture />
      </Suspense>
      <Container className="relative pt-2 pb-5 sm:pb-8 wide:py-8 lg:wide:py-16">
        <div className="max-w-xl wide:max-w-[50%] xl:wide:max-w-[46%]">
          <p className="mb-3 text-xs font-bold tracking-widest text-brand-yellow uppercase sm:text-sm">
            Sports and play infrastructure
          </p>
          <h1 className="text-[clamp(2rem,9.5vw,3.25rem)] leading-[1.1] font-bold tracking-tight text-balance wide:text-[clamp(2rem,4.6vw,4.5rem)] wide:leading-[1.06]">
            {BRAND_FOUNDATION.tagline}
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-white/85 sm:text-lg lg:mt-6 wide:max-lg:mt-3 wide:max-lg:text-base">
            Turf, courts, playgrounds and gear. One team from design to handover.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-2.5 min-[480px]:flex lg:mt-9 lg:gap-3">
            <Link
              href="/products"
              className={cn(heroButton, "bg-white text-brand-blue hover:bg-white/90")}
            >
              Explore products
            </Link>
            <Link
              href="/projects"
              className={cn(heroButton, "border border-white/50 text-white hover:bg-white/10")}
            >
              Our projects
            </Link>
          </div>
          <ul className="mt-10 hidden flex-wrap gap-x-6 gap-y-2 text-sm text-white/80 lg:flex">
            {BRAND_FOUNDATION.values.map((v) => (
              <li key={v} className="flex items-center gap-2">
                <Check className="size-4 text-brand-yellow" aria-hidden />
                {v}
              </li>
            ))}
          </ul>
        </div>
        {/* The desktop header already has this button. */}
        <Link
          href="/quote"
          className="mt-6 flex min-h-14 items-center justify-between gap-4 rounded-2xl bg-brand-blue px-5 font-bold text-white shadow-lg ring-1 shadow-ink/40 ring-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:hidden"
        >
          Get a free quote
          <span className="flex items-center gap-3 text-sm font-medium">
            <Suspense fallback={null}>
              <ResponseTime />
            </Suspense>
            <ArrowRight className="size-4 shrink-0" aria-hidden />
          </span>
        </Link>
      </Container>
    </section>
  );
}

const heroButton =
  "inline-flex min-h-12 items-center justify-center rounded-xl px-2 text-center text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white max-[359px]:text-sm min-[480px]:px-7";

/** How fast the team replies, from Admin > Settings. */
async function ResponseTime() {
  const site = await getSite().catch(() => null);
  return site?.response_time ? <span className="line-clamp-2">{site.response_time}</span> : null;
}

// Upright: takes the height the text leaves. Wide: fills the right side, behind the text.
const heroArt =
  "relative min-h-[34svh] flex-1 bg-brand-blue wide:absolute wide:inset-y-0 wide:right-0 wide:-z-10 wide:w-[56%] wide:bg-transparent";

function HeroIllustration() {
  return (
    <>
      <PlayScene className="absolute inset-0 size-full wide:mask-l-from-60% wide:mask-l-to-100%" />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-ink to-transparent wide:hidden"
      />
    </>
  );
}

function HeroDrawing() {
  return (
    <div className={heroArt}>
      <HeroIllustration />
    </div>
  );
}

async function HeroPicture() {
  const sections = await getHomeSections().catch(() => null);
  const photo = sections?.hero_image?.type === "image" ? sections.hero_image : null;
  if (!photo) {
    return (
      <Hero3D className={heroArt}>
        <HeroIllustration />
      </Hero3D>
    );
  }
  return (
    <>
      <MediaImage
        media={photo}
        alt="A GoPlay Infra playground"
        className="absolute inset-0 -z-10 rounded-none bg-ink"
        sizes="100vw"
        priority
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/70 via-45% to-brand-blue/30 wide:bg-linear-to-r wide:from-ink/90 wide:via-ink/60 wide:to-brand-blue/20"
      />
      <div className="min-h-[34svh] flex-1 wide:hidden" />
    </>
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
        <div data-reveal="stagger" className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {home.categories.map((group, i) => (
            <div
              key={group.value}
              // The first group (sports) is by far the longest: let it fill two rows.
              className="rounded-2xl border border-line p-5 sm:p-6 first:md:row-span-2"
            >
              <h3 className="mb-4 flex items-center gap-2.5 text-lg font-semibold text-ink">
                <span className={cn("size-2 rounded-full", groupDot(i))} aria-hidden />
                {group.label}
              </h3>
              <ul className="flex flex-wrap gap-2">
                {group.items.map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/products/${c.slug}`}
                      className="inline-flex min-h-10 items-center rounded-full border border-line px-4 text-sm text-ink transition-colors hover:border-brand-blue hover:text-brand-blue"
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
        <div data-reveal="stagger" className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
          {home.services
            .flatMap((g) => g.items)
            .slice(0, 8)
            .map((s) => (
              <ServiceCard key={s.slug} item={s} />
            ))}
        </div>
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
