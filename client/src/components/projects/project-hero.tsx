import Image from "next/image";
import Link from "next/link";
import { LuArrowLeft, LuArrowRight } from "react-icons/lu";

import { IndustryLabel } from "@/components/industries/industry-icon";
import { RevealSection } from "@/components/motion/reveal-section";
import { StockPhotoTag } from "@/components/shared/stock-photo-tag";
import { routes } from "@/config/routes";
import type {
  ProjectDetailPayload,
  ProjectNeighbour,
} from "@/lib/api/projects";

import { OpenGalleryLink } from "./open-gallery-link";

type ProjectHeroProps = {
  project: ProjectDetailPayload["project"];
  photoCount: number;
  prev: ProjectNeighbour | null;
  next: ProjectNeighbour | null;
  index: number;
  total: number;
};

export function ProjectHero({
  project,
  photoCount,
  prev,
  next,
  index,
  total,
}: ProjectHeroProps) {
  const facts = [
    project.city
      ? {
          label: "WHERE",
          value: project.state
            ? `${project.city}, ${project.state}`
            : project.city,
        }
      : null,
    project.industry.name || project.industry.short
      ? {
          label: "BUILT FOR",
          value: project.industry.name || project.industry.short,
        }
      : null,
    project.surface ? { label: "SURFACE", value: project.surface } : null,
    project.sizeText ? { label: "SIZE", value: project.sizeText } : null,
    project.handedOver
      ? { label: "HANDED OVER", value: project.handedOver }
      : null,
  ].filter((f): f is { label: string; value: string } => Boolean(f));

  const indexLabel = String(index).padStart(2, "0");
  const totalLabel = String(total).padStart(2, "0");

  return (
    <RevealSection
      onLoad
      aria-labelledby="prj-detail-hero-heading"
      className="relative isolate flex min-h-[calc(100svh-65px)] flex-col justify-between overflow-hidden bg-goplay-ink text-white lg:min-h-[calc(100svh-101px)]"
    >
      {/* Full-bleed cover photo */}
      <Image
        src={project.cover}
        alt={project.coverAlt}
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />

      <StockPhotoTag src={project.cover} className="top-3 bottom-auto" />

      {/* Top + bottom readability gradients */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(11,22,38,0.62)_0%,rgba(11,22,38,0.16)_34%,rgba(11,22,38,0.48)_68%,rgba(11,22,38,0.88)_100%)]"
      />

      {/* Top breadcrumb + headline */}
      <div className="relative z-10 mx-auto w-full max-w-[1328px] px-5 pt-6 md:px-10 lg:px-14 lg:pt-8">
        <nav
          aria-label="Breadcrumb"
          data-reveal="eyebrow"
          className="text-[13px] font-medium text-white/80"
        >
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href={routes.home} className="hover:text-white">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={routes.public.projects} className="hover:text-white">
                Projects
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-semibold text-white">{project.name}</li>
          </ol>
        </nav>

        <div className="mt-10 max-w-[820px] lg:mt-16">
          <IndustryLabel tone="light">
            {`PROJECT ${indexLabel} · ${project.industry.short.toUpperCase()}`}
          </IndustryLabel>

          <h1
            id="prj-detail-hero-heading"
            data-reveal="heading"
            className="mt-4 text-[40px] leading-[1.06] font-bold tracking-[-0.03em] text-white sm:text-[52px] lg:text-[64px] xl:text-[72px]"
          >
            {project.name}
          </h1>

          <div
            data-reveal="text"
            className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-3.5"
          >
            <Link
              href={`${routes.public.quote}?like=${encodeURIComponent(project.slug)}&for=${encodeURIComponent(project.industry.slug)}`}
              className="group inline-flex h-[54px] items-center justify-between gap-3 rounded-full bg-white py-1 pr-1.5 pl-6 text-[14.5px] font-bold text-goplay-ink transition-transform duration-200 hover:-translate-y-0.5 sm:justify-center"
            >
              <span>Get a quote for one like this</span>
              <span className="flex size-10 items-center justify-center rounded-full bg-goplay-blue text-white transition-transform duration-200 group-hover:-rotate-45">
                <LuArrowRight aria-hidden className="size-4" />
              </span>
            </Link>

            {photoCount >= 3 && <OpenGalleryLink photoCount={photoCount} />}
          </div>
        </div>
      </div>

      {/* Bottom strip: facts glass bar + pager */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1328px] flex-col justify-between gap-5 px-5 pb-7 pt-12 md:px-10 lg:flex-row lg:items-end lg:px-14 lg:pb-10">
        {facts.length > 0 ? (
          <dl
            data-reveal="text"
            className="grid grid-cols-2 divide-white/20 rounded-[18px] border border-white/20 bg-[#0B1626]/45 backdrop-blur-md lg:flex lg:divide-x"
          >
            {facts.slice(0, 5).map((fact, idx) => (
              <div
                key={fact.label}
                className={`px-4 py-3 lg:px-5 lg:py-3.5 ${
                  idx >= 4 ? "hidden lg:block" : ""
                } ${idx % 2 === 1 ? "border-l border-white/20 lg:border-l-0" : ""} ${
                  idx >= 2 ? "border-t border-white/20 lg:border-t-0" : ""
                }`}
              >
                <dt className="text-[10px] font-bold tracking-[0.12em] text-white/70 uppercase">
                  {fact.label}
                </dt>
                <dd className="mt-0.5 text-[13.5px] font-semibold whitespace-nowrap text-white">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <div />
        )}

        {(prev || next) && (
          <nav
            aria-label="Browse projects"
            data-reveal="text"
            className="flex items-center justify-between gap-2 rounded-[16px] bg-white px-2 py-2 text-goplay-ink shadow-[0_18px_40px_-20px_rgba(11,22,38,0.55)] lg:shrink-0"
          >
            {prev ? (
              <Link
                href={routes.public.project(prev.slug)}
                aria-label={`Previous project: ${prev.name}`}
                className="flex size-10 shrink-0 items-center justify-center rounded-full text-goplay-ink transition-colors hover:bg-goplay-paper"
              >
                <LuArrowLeft aria-hidden className="size-4" />
              </Link>
            ) : (
              <span className="size-10 shrink-0" />
            )}

            <div className="min-w-[150px] max-w-[210px] border-x border-[#E6ECF2] px-3.5 text-center lg:text-left">
              <p className="text-[10.5px] font-bold tracking-[0.12em] text-[#64748B] tabular-nums">
                {indexLabel} / {totalLabel}
              </p>
              <p className="truncate text-[13px] font-bold text-goplay-ink">
                {next ? `Next: ${next.name}` : project.name}
              </p>
            </div>

            {next ? (
              <Link
                href={routes.public.project(next.slug)}
                aria-label={`Next project: ${next.name}`}
                className="flex size-10 shrink-0 items-center justify-center rounded-full text-goplay-ink transition-colors hover:bg-goplay-paper"
              >
                <LuArrowRight aria-hidden className="size-4" />
              </Link>
            ) : (
              <span className="size-10 shrink-0" />
            )}
          </nav>
        )}
      </div>
    </RevealSection>
  );
}
