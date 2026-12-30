import Image from "next/image";
import Link from "next/link";
import {
  LuArrowDown,
  LuArrowLeft,
  LuArrowRight,
} from "react-icons/lu";

import { RevealSection } from "@/components/motion/reveal-section";
import { routes } from "@/config/routes";
import type {
  IndustryDetailPayload,
  IndustryNavItem,
  IndustryNeed,
} from "@/lib/api/industries";

import { IndustryLabel } from "./industry-icon";

type DetailHeroProps = {
  industry: IndustryDetailPayload["industry"];
  needs: readonly IndustryNeed[];
  prevIndustry: IndustryNavItem | null;
  nextIndustry: IndustryNavItem | null;
};

export function DetailHero({
  industry,
  needs,
  prevIndustry,
  nextIndustry,
}: DetailHeroProps) {
  const num = String(industry.orderIndex).padStart(2, "0");
  const total = String(industry.totalCount).padStart(2, "0");
  const previewNeeds = needs.slice(0, 3);
  const hasRealBrochure =
    Boolean(industry.brochureUrl) && !industry.brochureUrl?.startsWith("#");

  return (
    <RevealSection
      onLoad
      aria-labelledby="ind-detail-hero-heading"
      className="relative isolate flex min-h-[calc(100svh-65px)] flex-col justify-between overflow-hidden bg-goplay-ink text-white lg:min-h-[calc(100svh-101px)]"
    >
      {/* Full-bleed background photo */}
      <Image
        src={industry.heroImage}
        alt={industry.heroImageAlt}
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />

      {/* Top + bottom readability gradients */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0B1626]/65 via-[#0B1626]/25 to-[#0B1626]/82"
      />

      {/* Top content */}
      <div className="relative z-10 mx-auto w-full max-w-[1328px] px-5 pt-6 md:px-10 lg:px-14 lg:pt-8">
        <nav
          aria-label="Breadcrumb"
          data-reveal="eyebrow"
          className="text-[12.5px] font-medium text-white/80"
        >
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href={routes.home} className="hover:text-white">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={routes.public.industries} className="hover:text-white">
                Industries
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-bold text-white">{industry.name}</li>
          </ol>
        </nav>

        <div className="mt-8 max-w-[720px] lg:mt-12">
          <IndustryLabel tone="light">{`INDUSTRY ${num}`}</IndustryLabel>

          <h1
            id="ind-detail-hero-heading"
            data-reveal="heading"
            className="mt-3 text-[40px] leading-[1.06] font-bold tracking-[-0.03em] text-white md:text-[52px] xl:text-[64px]"
          >
            {industry.heroTitle}
          </h1>

          <div
            data-reveal="text"
            className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-3.5"
          >
            <Link
              href={`${routes.public.quote}?for=${encodeURIComponent(industry.slug)}`}
              className="inline-flex h-12 items-center justify-between gap-3 rounded-full bg-white py-1 pr-1.5 pl-6 text-[14.5px] font-bold text-goplay-ink transition-transform duration-200 hover:-translate-y-0.5 sm:justify-center"
            >
              <span>{industry.quoteButtonLabel}</span>
              <span className="flex size-9 items-center justify-center rounded-full bg-goplay-blue text-white">
                <LuArrowRight aria-hidden className="size-4" />
              </span>
            </Link>

            {hasRealBrochure && industry.brochureUrl && (
              <a
                href={industry.brochureUrl}
                target="_blank"
                rel="noopener noreferrer"
                download={industry.brochureName ?? undefined}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/40 bg-white/12 px-6 text-[14.5px] font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/22"
              >
                <span>Download brochure (PDF)</span>
                <LuArrowDown aria-hidden className="size-4" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Bottom strip: needs (left) + pager (right) */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1328px] flex-col justify-between gap-6 px-5 pb-8 pt-10 md:px-10 lg:flex-row lg:items-end lg:px-14 lg:pb-12">
        {previewNeeds.length > 0 ? (
          <div data-reveal="text" className="max-w-[300px]">
            <p className="text-[10.5px] font-extrabold tracking-[0.14em] text-white/75 uppercase">
              {`WHAT ${industry.shortName.toUpperCase()} NEED`}
            </p>
            <ul className="mt-2.5 divide-y divide-white/20 border-t border-white/20">
              {previewNeeds.map((need) => (
                <li
                  key={need.title}
                  className="flex items-center gap-2.5 py-2 text-[13.5px] font-medium text-white/95"
                >
                  <span
                    aria-hidden="true"
                    className="size-1.5 shrink-0 rounded-full bg-white"
                  />
                  <span>{need.title}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div />
        )}

        {(prevIndustry || nextIndustry) && (
          <nav
            aria-label="Browse industries"
            data-reveal="text"
            className="flex items-center justify-between gap-3 rounded-full bg-white px-2.5 py-2 text-goplay-ink shadow-[0_18px_40px_-20px_rgba(11,22,38,0.55)] sm:justify-start sm:gap-4"
          >
            {prevIndustry ? (
              <Link
                href={routes.public.industry(prevIndustry.slug)}
                aria-label={`Previous industry: ${prevIndustry.name}`}
                className="flex size-10 items-center justify-center rounded-full text-goplay-ink transition-colors hover:bg-goplay-paper"
              >
                <LuArrowLeft aria-hidden className="size-4" />
              </Link>
            ) : (
              <span className="size-10" />
            )}

            <div className="min-w-[140px] border-x border-[#E6ECF2] px-4 text-center sm:text-left">
              <p className="text-[10.5px] font-bold tracking-[0.12em] text-[#64748B] tabular-nums">
                {num} / {total}
              </p>
              <p className="truncate text-[13px] font-bold text-goplay-ink">
                {industry.name}
              </p>
            </div>

            {nextIndustry ? (
              <Link
                href={routes.public.industry(nextIndustry.slug)}
                aria-label={`Next industry: ${nextIndustry.name}`}
                className="flex size-10 items-center justify-center rounded-full text-goplay-ink transition-colors hover:bg-goplay-paper"
              >
                <LuArrowRight aria-hidden className="size-4" />
              </Link>
            ) : (
              <span className="size-10" />
            )}
          </nav>
        )}
      </div>
    </RevealSection>
  );
}
