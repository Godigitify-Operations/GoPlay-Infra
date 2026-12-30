"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { LuArrowLeft, LuArrowRight } from "react-icons/lu";

import { RevealSection } from "@/components/motion/reveal-section";
import type { IndustrySolution } from "@/lib/api/industries";
import { cn } from "@/lib/utils";

import { IndustryLabel } from "./industry-icon";

type DetailSolutionsCarouselProps = {
  shortName: string;
  solutions: readonly IndustrySolution[];
  heading?: string;
};

export function DetailSolutionsCarousel({
  shortName,
  solutions,
  heading,
}: DetailSolutionsCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  if (solutions.length === 0) return null;

  const sectionHeading = heading ?? `Made for ${shortName.toLowerCase()}.`;

  function scrollToIndex(nextIdx: number) {
    const clamped = Math.max(0, Math.min(solutions.length - 1, nextIdx));
    setActiveIdx(clamped);
    const track = trackRef.current;
    if (!track) return;
    const child = track.children[clamped] as HTMLElement | undefined;
    if (child) {
      track.scrollTo({
        left: child.offsetLeft,
        behavior: "smooth",
      });
    }
  }

  function handleScroll() {
    const track = trackRef.current;
    if (!track) return;
    const first = track.children[0] as HTMLElement | undefined;
    if (!first) return;
    const step = first.offsetWidth + 20;
    const idx = Math.round(track.scrollLeft / step);
    setActiveIdx(Math.max(0, Math.min(solutions.length - 1, idx)));
  }

  const progressPct = ((activeIdx + 1) / solutions.length) * 100;

  return (
    <RevealSection
      aria-labelledby="ind-detail-solutions-heading"
      className="flex flex-col justify-center bg-goplay-paper py-16 md:py-20 lg:min-h-[82svh] lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1328px] px-5 md:px-10 lg:px-14">
        <IndustryLabel>WHAT WE BUILD</IndustryLabel>

        <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h2
            id="ind-detail-solutions-heading"
            data-reveal="heading"
            className="text-[30px] leading-[1.08] font-semibold tracking-[-0.03em] text-goplay-ink sm:text-[38px] lg:text-[44px]"
          >
            {sectionHeading}
          </h2>

          {solutions.length > 1 && (
            <div data-reveal="text" className="hidden items-center gap-2.5 sm:flex">
              <button
                type="button"
                aria-label="Previous solution"
                disabled={activeIdx === 0}
                onClick={() => scrollToIndex(activeIdx - 1)}
                className={cn(
                  "flex size-11 cursor-pointer items-center justify-center rounded-full border transition-colors",
                  activeIdx === 0
                    ? "cursor-not-allowed border-[#DCE2E8] bg-white text-[#94A3B8]"
                    : "border-[#DCE2E8] bg-white text-goplay-ink hover:border-goplay-ink",
                )}
              >
                <LuArrowLeft aria-hidden className="size-4" />
              </button>
              <button
                type="button"
                aria-label="Next solution"
                disabled={activeIdx >= solutions.length - 1}
                onClick={() => scrollToIndex(activeIdx + 1)}
                className={cn(
                  "flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors",
                  activeIdx >= solutions.length - 1
                    ? "cursor-not-allowed bg-[#DCE2E8] text-white"
                    : "bg-goplay-ink text-white hover:bg-goplay-blue",
                )}
              >
                <LuArrowRight aria-hidden className="size-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Horizontal snap-scroll rail */}
      <div className="mx-auto mt-8 w-full max-w-[1328px] px-5 md:px-10 lg:mt-10 lg:px-14">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          data-lenis-prevent-wheel
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {solutions.map((sol, idx) => (
            <Link
              key={sol.serviceSlug + sol.title}
              href={sol.href}
              data-reveal="card"
              className="group relative h-[380px] w-[280px] shrink-0 snap-start overflow-hidden rounded-2xl bg-goplay-ink text-white sm:h-[420px] sm:w-[320px] lg:h-[480px] lg:w-[380px] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-goplay-blue focus-visible:ring-offset-4"
            >
              <Image
                src={sol.image}
                alt={sol.imageAlt}
                fill
                sizes="(max-width: 640px) 280px, (max-width: 1024px) 320px, 380px"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1626]/88 via-[#0B1626]/20 to-[#0B1626]/25"
              />

              <span className="absolute top-5 left-5 inline-flex h-7 items-center rounded-full bg-white/18 px-3 text-[11.5px] font-bold tracking-[0.06em] text-white tabular-nums backdrop-blur-md">
                {String(idx + 1).padStart(2, "0")}
              </span>

              <div className="absolute inset-x-0 bottom-0 p-6">
                <h3 className="text-[22px] leading-[1.15] font-bold tracking-[-0.02em] text-white">
                  {sol.title}
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-[1.45] text-white/85">
                  {sol.line}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-bold text-white transition-transform duration-200 group-hover:translate-x-1">
                  <span>See service</span>
                  <LuArrowRight aria-hidden className="size-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Progress line + counter */}
        <div className="mt-6 flex items-center gap-4">
          <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-[#DCE2E8]">
            <div
              className="h-full rounded-full bg-goplay-ink transition-[width] duration-300 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="shrink-0 text-[12px] font-bold tracking-[0.08em] text-[#64748B] tabular-nums">
            {String(activeIdx + 1).padStart(2, "0")} /{" "}
            {String(solutions.length).padStart(2, "0")}
          </span>
        </div>
      </div>
    </RevealSection>
  );
}
