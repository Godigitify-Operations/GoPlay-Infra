"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LuArrowRight } from "react-icons/lu";

import { RevealSection } from "@/components/motion/reveal-section";
import { routes } from "@/config/routes";
import type {
  IndustryHubContent,
  IndustryHubSummary,
} from "@/lib/api/industries";
import { cn } from "@/lib/utils";

import { IndustryLabel } from "./industry-icon";

type HubHeroProps = {
  hub: IndustryHubContent;
  industries: readonly IndustryHubSummary[];
};

export function HubHero({ hub, industries }: HubHeroProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = industries.length;

  useEffect(() => {
    if (count <= 1 || paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const id = window.setInterval(() => {
      setActiveIdx((i) => (i + 1) % count);
    }, 4000);
    return () => window.clearInterval(id);
  }, [count, paused]);

  const current = industries[activeIdx] ?? industries[0];
  const total = String(count).padStart(2, "0");

  return (
    <RevealSection
      onLoad
      aria-labelledby="ind-hub-hero-heading"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative isolate flex min-h-[calc(100svh-65px)] flex-col justify-between overflow-hidden bg-goplay-ink text-white lg:min-h-[calc(100svh-101px)]"
    >
      {/* Rotating full-bleed background photos */}
      {industries.map((ind, idx) => {
        const isActive = idx === activeIdx;
        return (
          <div
            key={ind.slug}
            aria-hidden={!isActive}
            className={cn(
              "absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none",
              isActive ? "z-0 opacity-100" : "-z-10 opacity-0",
            )}
          >
            <Image
              src={ind.cardImage}
              alt={ind.cardImageAlt}
              fill
              priority={idx === 0}
              sizes="100vw"
              className={cn(
                "object-cover transition-transform duration-[4500ms] ease-out motion-reduce:transition-none",
                isActive ? "scale-100" : "scale-[1.08]",
              )}
            />
          </div>
        );
      })}

      {/* Dark gradient: 55% top, light mid, 90% bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(180deg,rgba(11,22,38,0.58)_0%,rgba(11,22,38,0.12)_32%,rgba(11,22,38,0.42)_65%,rgba(11,22,38,0.9)_100%)]"
      />

      {/* Top breadcrumb */}
      <div className="relative z-20 mx-auto w-full max-w-[1328px] px-5 pt-6 md:px-10 lg:px-14 lg:pt-8">
        <nav
          aria-label="Breadcrumb"
          data-reveal="eyebrow"
          className="text-[13px] font-medium text-white/80"
        >
          <ol className="flex items-center gap-2">
            <li>
              <Link href={routes.home} className="hover:text-white">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-semibold text-white">Industries</li>
          </ol>
        </nav>
      </div>

      {/* Center / Main headline + right column */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1328px] flex-1 flex-col justify-end px-5 pb-8 pt-14 md:px-10 lg:flex-row lg:items-end lg:justify-between lg:gap-12 lg:px-14 lg:pb-10">
        <div>
          <IndustryLabel tone="light">{`${hub.eyebrow} · ${total}`}</IndustryLabel>
          <h1
            id="ind-hub-hero-heading"
            data-reveal="heading"
            className="mt-4 text-[50px] leading-[0.98] font-semibold tracking-[-0.04em] text-white sm:text-[74px] lg:text-[98px] xl:text-[116px]"
          >
            {hub.h1Line1}
            <br />
            {hub.h1Line2}
          </h1>
        </div>

        <div
          data-reveal="text"
          className="mt-6 flex max-w-[390px] flex-col items-start gap-5 lg:mt-0 lg:pb-2"
        >
          <p className="text-[16px] leading-[1.58] text-white/90 sm:text-[17.5px]">
            {hub.sub}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#pick-your-ground"
              className="group inline-flex h-[54px] items-center gap-2.5 rounded-full bg-white px-6 text-[14.5px] font-bold text-goplay-ink transition-transform duration-200 hover:-translate-y-0.5"
            >
              <span>Find your industry</span>
            </a>
            <Link
              href={routes.public.quote}
              className="inline-flex h-[54px] items-center gap-2 rounded-full border-[1.5px] border-white/60 bg-white/10 px-6 text-[14.5px] font-bold text-white backdrop-blur-md transition-colors hover:bg-white/20"
            >
              <span>Get a free quote</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom ticker (desktop) & caption (mobile) */}
      {count > 0 && current && (
        <div className="relative z-20 mx-auto w-full max-w-[1328px] px-5 pb-6 md:px-10 lg:px-14 lg:pb-8">
          {/* Mobile caption */}
          <div className="flex items-center gap-3 text-white lg:hidden">
            <span className="text-[12px] font-bold tracking-[0.1em] text-white/80 tabular-nums">
              {String(activeIdx + 1).padStart(2, "0")} / {total}
            </span>
            <Link
              href={routes.public.industry(current.slug)}
              className="inline-flex items-center gap-1.5 text-[15px] font-bold"
            >
              <span>{current.name}</span>
              <LuArrowRight aria-hidden className="size-4" />
            </Link>
          </div>

          {/* Desktop ticker */}
          <div
            className="hidden gap-4 lg:grid"
            style={{
              gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`,
            }}
          >
            {industries.map((ind, idx) => {
              const isActive = idx === activeIdx;
              return (
                <Link
                  key={ind.slug}
                  href={routes.public.industry(ind.slug)}
                  onMouseEnter={() => setActiveIdx(idx)}
                  className="group block pt-3 text-left transition-colors"
                >
                  <span className="relative block h-[2px] w-full overflow-hidden bg-white/25">
                    <span
                      key={isActive ? `active-${activeIdx}` : `idle-${idx}`}
                      className={cn(
                        "block h-full origin-left bg-white",
                        isActive
                          ? paused
                            ? "w-full"
                            : "ind-ticker-fill w-full"
                          : "w-0",
                      )}
                    />
                  </span>
                  <span
                    className={cn(
                      "mt-2.5 block text-[11px] font-bold tracking-[0.08em] tabular-nums transition-colors",
                      isActive ? "text-white/90" : "text-white/50",
                    )}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 block truncate text-[14px] font-semibold transition-colors group-hover:text-white",
                      isActive ? "text-white" : "text-white/60",
                    )}
                  >
                    {ind.shortName}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </RevealSection>
  );
}
