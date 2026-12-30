"use client";

import Link from "next/link";
import { useRef } from "react";
import { LuArrowRight } from "react-icons/lu";

import { IndustryLabel } from "@/components/industries/industry-icon";
import { RevealSection } from "@/components/motion/reveal-section";
import {
  BeforeAfter,
  runBeforeAfterNudge,
  type BeforeAfterHandle,
} from "@/components/shared/before-after";
import { DevTodoChip } from "@/components/shared/dev-todo-chip";
import { StockPhotoTag } from "@/components/shared/stock-photo-tag";
import { routes } from "@/config/routes";
import type { ProjectSpotlight } from "@/lib/api/projects";

export function ProjectsSpotlight({
  spotlight,
}: {
  spotlight: ProjectSpotlight | null;
}) {
  const sliderRef = useRef<BeforeAfterHandle>(null);

  if (!spotlight || !spotlight.before) return null;

  type SpotlightFact = {
    label: string;
    value: string;
    href?: string;
    isSample?: boolean;
  };

  const candidateFacts: (SpotlightFact | null)[] = [
    {
      label: "Built for",
      value: spotlight.industry.name || spotlight.industry.short,
      href: routes.public.industry(spotlight.industry.slug),
    },
    spotlight.surface ? { label: "Surface", value: spotlight.surface } : null,
    spotlight.sizeText ? { label: "Size", value: spotlight.sizeText } : null,
    spotlight.durationText
      ? {
          label: "Time on site",
          value: spotlight.durationText,
          isSample: spotlight.isSample,
        }
      : null,
    spotlight.handedOver
      ? { label: "Handed over", value: spotlight.handedOver }
      : null,
  ];
  const facts = candidateFacts.filter((f): f is SpotlightFact => f !== null);

  return (
    <RevealSection
      aria-labelledby="prj-spotlight-heading"
      afterReveal={() => {
        runBeforeAfterNudge(sliderRef.current, 52);
      }}
      className="bg-white py-12 md:py-16 lg:py-20"
    >
      <div className="mx-auto grid w-full max-w-[1328px] grid-cols-1 gap-8 px-5 md:px-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center lg:gap-12 lg:px-14">
        {/* Slider (second on mobile, left on desktop) */}
        <div
          data-reveal="card"
          className="relative order-2 h-[320px] w-full overflow-hidden rounded-[24px] bg-goplay-ink sm:h-[420px] lg:order-1 lg:h-[520px] lg:rounded-[32px]"
        >
          <BeforeAfter
            ref={sliderRef}
            before={spotlight.before}
            after={spotlight.cover}
            altBefore={spotlight.beforeAlt || `Before ${spotlight.name}`}
            altAfter={spotlight.coverAlt}
            beforeLabel="BEFORE"
            afterLabel="AFTER"
            start={52}
            step={5}
            ariaLabel={`Compare before and after for ${spotlight.name}`}
          />
          <StockPhotoTag src={spotlight.before} />
        </div>

        {/* Story + facts + buttons (first on mobile, right on desktop) */}
        <div className="order-1 lg:order-2">
          <IndustryLabel>
            {`SPOTLIGHT · ${spotlight.industry.short.toUpperCase()}`}
          </IndustryLabel>

          <h2
            id="prj-spotlight-heading"
            data-reveal="heading"
            className="mt-3 text-[32px] leading-[1.04] font-semibold tracking-[-0.035em] text-goplay-ink sm:text-[42px] lg:text-[50px]"
          >
            {spotlight.name}
          </h2>

          {spotlight.briefSummary && (
            <p
              data-reveal="text"
              className="mt-4 text-[15.5px] leading-[1.6] text-[#4A5B73]"
            >
              {spotlight.briefSummary}
              {spotlight.isSample && <DevTodoChip label="TODO content" />}
            </p>
          )}

          {facts.length > 0 && (
            <dl
              data-reveal="card"
              className="mt-6 divide-y divide-[#E6ECF2] border-t-[1.5px] border-t-goplay-ink border-b border-b-[#E6ECF2]"
            >
              {facts.map((fact) => (
                <div
                  key={fact.label}
                  className="flex items-center justify-between gap-4 py-3 text-[14px]"
                >
                  <dt className="text-[#64748B]">{fact.label}</dt>
                  <dd className="text-right font-semibold text-goplay-ink">
                    {fact.href ? (
                      <Link
                        href={fact.href}
                        className="text-goplay-blue hover:underline"
                      >
                        {fact.value}
                      </Link>
                    ) : (
                      <>
                        {fact.value}
                        {fact.isSample && <DevTodoChip label="TODO" />}
                      </>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          <div
            data-reveal="cta"
            className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
          >
            <Link
              href={routes.public.project(spotlight.slug)}
              className="group inline-flex h-[52px] items-center justify-center gap-3 rounded-full bg-goplay-blue py-1 pr-1.5 pl-6 text-[14px] font-bold text-white transition-transform duration-200 hover:-translate-y-0.5 sm:justify-start"
            >
              <span>View the project</span>
              <span className="flex size-9 items-center justify-center rounded-full bg-white text-goplay-blue transition-transform duration-200 group-hover:-rotate-45">
                <LuArrowRight aria-hidden className="size-4" />
              </span>
            </Link>

            <Link
              href={`${routes.public.quote}?like=${encodeURIComponent(spotlight.slug)}&for=${encodeURIComponent(spotlight.industry.slug)}`}
              className="inline-flex h-[52px] items-center justify-center rounded-full border-[1.5px] border-goplay-ink bg-white px-5 text-[14px] font-bold text-goplay-ink transition-colors hover:bg-goplay-ink hover:text-white"
            >
              Get a quote for one like this
            </Link>
          </div>
        </div>
      </div>
    </RevealSection>
  );
}
