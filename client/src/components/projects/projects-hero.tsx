"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LuArrowDown } from "react-icons/lu";

import { IndustryLabel } from "@/components/industries/industry-icon";
import { RevealSection } from "@/components/motion/reveal-section";
import { StockPhotoTag } from "@/components/shared/stock-photo-tag";
import { routes } from "@/config/routes";
import type { ProjectCardItem } from "@/lib/api/projects";
import { cn } from "@/lib/utils";

type ProjectsHeroProps = {
  featured: readonly ProjectCardItem[];
  totalPublished: number;
};

export function ProjectsHero({ featured, totalPublished }: ProjectsHeroProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = featured.length;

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

  const current = featured[activeIdx] ?? featured[0];
  const totalLabel = String(totalPublished).padStart(2, "0");
  const countLabel = String(count).padStart(2, "0");

  return (
    <RevealSection
      onLoad
      aria-labelledby="prj-hub-hero-heading"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative isolate flex min-h-[calc(100svh-65px)] flex-col justify-between overflow-hidden bg-goplay-ink text-white lg:min-h-[calc(100svh-101px)]"
    >
      {/* Rotating full-bleed cover photos */}
      {featured.map((item, idx) => {
        const isActive = idx === activeIdx;
        return (
          <div
            key={item.slug}
            aria-hidden={!isActive}
            className={cn(
              "absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none",
              isActive ? "z-0 opacity-100" : "-z-10 opacity-0",
            )}
          >
            <Image
              src={item.cover}
              alt={item.coverAlt}
              fill
              priority={idx === 0}
              sizes="100vw"
              className={cn(
                "object-cover transition-transform duration-[4500ms] ease-out motion-reduce:transition-none",
                isActive ? "scale-100" : "scale-[1.08]",
              )}
            />
            <StockPhotoTag src={item.cover} className="top-3 bottom-auto" />
          </div>
        );
      })}

      {/* Dark readability gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(180deg,rgba(11,22,38,0.58)_0%,rgba(11,22,38,0.12)_32%,rgba(11,22,38,0.45)_65%,rgba(11,22,38,0.9)_100%)]"
      />

      {/* Breadcrumb */}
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
            <li className="font-semibold text-white">Projects</li>
          </ol>
        </nav>
      </div>

      {/* Main title + right column */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1328px] flex-1 flex-col justify-end px-5 pb-8 pt-14 md:px-10 lg:flex-row lg:items-end lg:justify-between lg:gap-12 lg:px-14 lg:pb-10">
        <div>
          <IndustryLabel tone="light">{`PROJECTS · ${totalLabel}`}</IndustryLabel>
          <h1
            id="prj-hub-hero-heading"
            data-reveal="heading"
            className="mt-4 text-[42px] leading-[1.05] font-bold tracking-[-0.03em] text-white sm:text-[54px] lg:text-[64px] xl:text-[72px]"
          >
            Grounds
            <br />
            we built.
          </h1>
        </div>

        <div
          data-reveal="text"
          className="mt-6 flex max-w-[390px] flex-col items-start gap-5 lg:mt-0 lg:pb-2"
        >
          <p className="text-[16px] leading-[1.58] text-white/90 sm:text-[17.5px]">
            Courts, turfs, tracks and play areas across India, planned, built
            and handed over by one team.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#all-projects"
              className="inline-flex h-[54px] items-center gap-2 rounded-full bg-white px-6 text-[14.5px] font-bold text-goplay-ink transition-transform duration-200 hover:-translate-y-0.5"
            >
              <span>See all projects</span>
              <LuArrowDown aria-hidden className="size-4 lg:hidden" />
            </a>
            <Link
              href={routes.public.quote}
              className="hidden h-[54px] items-center rounded-full border-[1.5px] border-white/60 bg-white/10 px-6 text-[14.5px] font-bold text-white backdrop-blur-md transition-colors hover:bg-white/20 sm:inline-flex"
            >
              Get a free quote
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom ticker (desktop) & caption (mobile) */}
      {count > 0 && current && (
        <div className="relative z-20 mx-auto w-full max-w-[1328px] px-5 pb-6 md:px-10 lg:px-14 lg:pb-8">
          {/* Mobile caption */}
          <div className="flex items-baseline justify-between gap-3 text-white lg:hidden">
            <div className="flex min-w-0 items-baseline gap-2.5">
              <span className="shrink-0 text-[12px] font-bold tracking-[0.1em] text-white/80 tabular-nums">
                {String(activeIdx + 1).padStart(2, "0")} / {countLabel}
              </span>
              <Link
                href={routes.public.project(current.slug)}
                className="truncate text-[15px] font-bold"
              >
                {current.name}
              </Link>
            </div>
            <span className="shrink-0 text-[12.5px] text-white/75">
              {current.city}
            </span>
          </div>

          {/* Desktop ticker */}
          <div
            className="hidden gap-4 lg:grid"
            style={{
              gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`,
            }}
          >
            {featured.map((item, idx) => {
              const isActive = idx === activeIdx;
              return (
                <Link
                  key={item.slug}
                  href={routes.public.project(item.slug)}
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
                      "mt-2.5 block truncate text-[11px] font-bold tracking-[0.08em] uppercase tabular-nums transition-colors",
                      isActive ? "text-white/90" : "text-white/50",
                    )}
                  >
                    {`${String(idx + 1).padStart(2, "0")} · ${item.city}`}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 block truncate text-[14px] font-semibold transition-colors group-hover:text-white",
                      isActive ? "text-white" : "text-white/60",
                    )}
                  >
                    {item.name}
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
