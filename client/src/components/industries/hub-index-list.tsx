"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { LuArrowRight } from "react-icons/lu";

import { RevealSection } from "@/components/motion/reveal-section";
import { routes } from "@/config/routes";
import type { IndustryHubSummary } from "@/lib/api/industries";
import { cn } from "@/lib/utils";

import { IndustryLabel } from "./industry-icon";

export function HubIndexList({
  industries,
}: {
  industries: readonly IndustryHubSummary[];
}) {
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  if (industries.length === 0) return null;

  return (
    <RevealSection
      id="pick-your-ground"
      aria-labelledby="ind-index-heading"
      className="flex scroll-mt-24 items-center bg-white py-16 md:py-20 lg:min-h-[76svh] lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1328px] px-5 md:px-10 lg:px-14">
        <IndustryLabel>Who we build for</IndustryLabel>

        <div className="mt-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <h2
            id="ind-index-heading"
            data-reveal="heading"
            className="text-[30px] leading-[1.08] font-semibold tracking-[-0.03em] text-goplay-ink sm:text-[38px] lg:text-[44px]"
          >
            Pick your ground.
          </h2>
          <p
            data-reveal="text"
            className="text-[13px] font-medium text-[#64748B] tabular-nums"
          >
            {String(industries.length).padStart(2, "0")} industries · each with
            its own page
          </p>
        </div>

        <ul className="mt-7 border-t border-[#DCE2E8] lg:mt-9">
          {industries.map((ind, idx) => {
            const hovered = hoveredSlug === ind.slug;
            return (
              <li
                key={ind.slug}
                data-reveal="card"
                onMouseEnter={() => setHoveredSlug(ind.slug)}
                onMouseLeave={() => setHoveredSlug(null)}
                className="relative border-b border-[#DCE2E8]"
              >
                <Link
                  href={routes.public.industry(ind.slug)}
                  className="group relative flex items-center justify-between gap-4 py-4 lg:grid lg:grid-cols-[44px_minmax(0,1fr)_320px_48px] lg:items-center lg:gap-6 lg:py-5"
                >
                  {/* Desktop number */}
                  <span className="hidden text-[13px] font-bold text-[#8A96A5] tabular-nums lg:block">
                    {String(idx + 1).padStart(2, "0")}
                  </span>

                  {/* Mobile thumb + name */}
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="relative h-[66px] w-[88px] shrink-0 overflow-hidden rounded-[12px] bg-[#F4F6F8] lg:hidden">
                      <Image
                        src={ind.cardImage}
                        alt={ind.cardImageAlt}
                        fill
                        sizes="88px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[11px] font-bold text-[#8A96A5] tabular-nums lg:hidden">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-2.5 text-[19px] leading-[1.15] font-semibold tracking-[-0.025em] text-goplay-ink transition-transform duration-300 ease-out sm:text-[22px] lg:text-[30px] xl:text-[32px]",
                          hovered && "lg:translate-x-[10px]",
                        )}
                      >
                        <span
                          aria-hidden="true"
                          style={{ backgroundColor: ind.color }}
                          className={cn(
                            "hidden size-2.5 shrink-0 rounded-full transition-all duration-300 lg:inline-block",
                            hovered
                              ? "scale-100 opacity-100"
                              : "w-0 scale-0 opacity-0",
                          )}
                        />
                        <span className="truncate">{ind.name}</span>
                      </span>
                    </div>
                  </div>

                  {/* Desktop right description + builds */}
                  <div className="hidden min-w-0 lg:block">
                    <p
                      className={cn(
                        "text-[14px] leading-snug text-[#4A5B73] transition-opacity duration-200",
                        hovered && "opacity-0",
                      )}
                    >
                      {ind.line}
                    </p>
                    {ind.builds.length > 0 && (
                      <p
                        className={cn(
                          "mt-1.5 text-[12px] font-medium text-[#8A96A5] transition-opacity duration-200",
                          hovered && "opacity-0",
                        )}
                      >
                        {ind.builds.join(" · ")}
                      </p>
                    )}
                  </div>

                  {/* Desktop floating tilted photo */}
                  <div
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute right-[76px] z-20 hidden h-[144px] w-[216px] overflow-hidden rounded-2xl shadow-[0_20px_44px_-16px_rgba(20,36,56,0.42)] transition-all duration-300 ease-out lg:block",
                      hovered
                        ? "-rotate-3 scale-100 opacity-100"
                        : "rotate-0 scale-90 opacity-0",
                    )}
                  >
                    <Image
                      src={ind.cardImage}
                      alt=""
                      fill
                      sizes="216px"
                      className="object-cover"
                    />
                  </div>

                  {/* Round arrow */}
                  <span
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-full border border-[#DCE2E8] text-goplay-ink transition-all duration-300",
                      hovered &&
                        "lg:border-goplay-blue lg:bg-goplay-blue lg:text-white lg:-rotate-45",
                    )}
                  >
                    <LuArrowRight aria-hidden className="size-4" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </RevealSection>
  );
}
