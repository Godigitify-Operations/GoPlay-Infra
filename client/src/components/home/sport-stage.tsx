"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import {
  LuArrowLeft,
  LuArrowRight,
  LuCircleDot,
  LuDribbble,
  LuDumbbell,
  LuFlag,
  LuFootprints,
  LuGrid2X2,
  LuTrees,
  LuTrophy,
} from "react-icons/lu";

import type { sports as sportsList } from "@/content/home";

import { CourtPlan } from "./court-plan";

type SportItem = (typeof sportsList)[number];

export function SportIcon({
  icon,
  className = "size-4",
}: {
  icon: SportItem["icon"];
  className?: string;
}) {
  switch (icon) {
    case "football":
      return <LuCircleDot aria-hidden className={className} />;
    case "cricket":
      return <LuTrophy aria-hidden className={className} />;
    case "basketball":
      return <LuDribbble aria-hidden className={className} />;
    case "tennis":
      return <LuFlag aria-hidden className={className} />;
    case "multi":
      return <LuGrid2X2 aria-hidden className={className} />;
    case "track":
      return <LuFootprints aria-hidden className={className} />;
    case "slide":
      return <LuTrees aria-hidden className={className} />;
    case "gym":
      return <LuDumbbell aria-hidden className={className} />;
  }
}

type SportStageProps = {
  sport: SportItem;
  prevSport: SportItem | null;
  index: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
};

export function SportStage({
  sport,
  prevSport,
  index,
  total,
  onPrev,
  onNext,
}: SportStageProps) {
  const dragStartX = useRef<number | null>(null);
  const counterLabel = String(index + 1).padStart(2, "0");
  const totalLabel = String(total).padStart(2, "0");

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if ((e.target as Element).closest("button")) return;
    dragStartX.current = e.clientX;
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (dx <= -40) onNext();
    else if (dx >= 40) onPrev();
  }

  return (
    <div
      id="sport-stage-panel"
      data-stage-card
      className="relative overflow-hidden rounded-[24px] bg-white shadow-[0_30px_60px_rgba(20,36,56,0.10)] md:rounded-[32px]"
    >
      {/* 3px Sun Yellow progress bar along top edge */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 z-30 h-[3px] bg-[#E9EFF6]"
      >
        <div
          data-progress
          className="h-full w-full origin-left bg-[#FFCC0D] will-change-transform"
          style={{ transform: `scaleX(${(index + 1) / total})` }}
        />
      </div>

      <div className="grid grid-cols-1 lg:min-h-[520px] lg:grid-cols-[1.45fr_1fr]">
        {/* Photo Side */}
        <div
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            dragStartX.current = null;
          }}
          style={{ touchAction: "pan-y" }}
          className="relative h-[270px] w-full overflow-hidden bg-[#142438] select-none sm:h-[330px] lg:h-full lg:min-h-[520px]"
        >
          {/* Outgoing photo stays underneath during wipe */}
          {prevSport && (
            <div className="absolute inset-0">
              <Image
                src={prevSport.photo}
                alt=""
                fill
                sizes="(min-width: 1024px) 58vw, 100vw"
                className="object-cover object-center"
              />
            </div>
          )}

          {/* Incoming photo wipes from left & gently zooms out */}
          <div
            key={sport.slug}
            data-photo-new
            className="absolute inset-0 overflow-hidden will-change-[clip-path]"
          >
            <Image
              src={sport.photo}
              alt=""
              fill
              loading="lazy"
              sizes="(min-width: 1024px) 58vw, 100vw"
              className="object-cover object-center will-change-transform"
            />
          </div>

          {/* Readability gradient */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-[#0B1626]/65 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[28%] bg-gradient-to-b from-[#0B1626]/45 to-transparent"
          />

          {/* Top-left counter */}
          <p className="pointer-events-none absolute top-4 left-4 z-10 flex items-baseline gap-1 font-sans text-white sm:top-6 sm:left-6">
            <span className="text-[24px] leading-none font-bold sm:text-[30px]">
              {counterLabel}
            </span>
            <span className="text-[12px] font-medium text-white/75 sm:text-[13px]">
              / {totalLabel}
            </span>
          </p>

          {/* Top-right prev/next glass buttons */}
          <div className="absolute top-4 right-4 z-10 flex items-center gap-2 sm:top-6 sm:right-6">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous sport"
              className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#0B1626]/40 text-white backdrop-blur-md transition-colors hover:bg-[#0B1626]/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFCC0D] sm:size-[46px]"
            >
              <LuArrowLeft aria-hidden className="size-4 sm:size-5" />
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Next sport"
              className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#0B1626]/40 text-white backdrop-blur-md transition-colors hover:bg-[#0B1626]/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFCC0D] sm:size-[46px]"
            >
              <LuArrowRight aria-hidden className="size-4 sm:size-5" />
            </button>
          </div>

          {/* Bottom-left frosted glass Court Plan card */}
          <div
            data-plan
            className="pointer-events-none absolute bottom-3.5 left-3.5 z-10 w-[176px] rounded-[16px] border border-white/22 bg-[#0B1626]/52 p-3 backdrop-blur-[12px] sm:bottom-6 sm:left-6 sm:w-[232px] sm:p-3.5"
          >
            <div className="mb-1.5 flex items-center justify-between gap-2 text-[10.5px] font-semibold sm:text-[11.5px]">
              <span className="text-white">{sport.planLabel}</span>
              <span className="text-[#FFCC0D]">Top view</span>
            </div>
            <CourtPlan key={sport.plan} kind={sport.plan} />
          </div>
        </div>

        {/* Info Side */}
        <div className="flex flex-col justify-between px-6 py-6 sm:px-7 sm:py-6 lg:px-8 lg:py-7">
          <div key={sport.slug}>
            <p
              data-panel-item
              className="inline-flex items-center gap-2 text-[11.5px] font-semibold tracking-[0.12em] text-[#3A5B74] uppercase"
            >
              <span className="grid size-6.5 place-items-center rounded-full bg-[#EEF3FF] text-[#0033B8]">
                <SportIcon icon={sport.icon} className="size-3.5" />
              </span>
              <span>Build for {sport.name.toLowerCase()}</span>
            </p>

            <h3
              data-panel-item
              className="mt-2 text-[28px] leading-[1.08] font-bold tracking-[-0.025em] text-[#142438] lg:text-[34px]"
            >
              {sport.name}
            </h3>

            <p
              data-panel-item
              className="mt-2 text-[15px] leading-[1.5] text-[#3A5B74] lg:text-[15.5px]"
            >
              {sport.line}
            </p>

            {/* Surfaces */}
            <div data-panel-item className="mt-4">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-[#3A5B74] uppercase">
                Surfaces we build
              </p>
              <ul className="mt-2 space-y-1.5">
                {sport.surfaces.map(([name, swatch]) => (
                  <li
                    key={name}
                    className="flex items-center gap-2.5 rounded-[12px] border border-[#DDE6EB] bg-white px-3.5 py-2 text-[14px] font-medium text-[#142438]"
                  >
                    <span
                      aria-hidden="true"
                      className="size-3.5 shrink-0 rounded-[4px]"
                      style={{ backgroundColor: swatch }}
                    />
                    <span>{name}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Common sizes */}
            <div data-panel-item className="mt-4">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-[#3A5B74] uppercase">
                Common sizes
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {sport.sizes.map((size) => (
                  <span
                    key={size}
                    className="inline-flex h-[32px] items-center rounded-full bg-[#F5F7FA] px-3 text-[13px] font-medium text-[#142438]"
                  >
                    {size}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom CTAs */}
          <div
            data-panel-item
            className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3"
          >
            <Link
              href={`/quote?sport=${sport.slug}`}
              className="group inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#0033B8] px-5 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#002899] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8] sm:w-auto"
            >
              <span>{sport.cta}</span>
              <LuArrowRight
                aria-hidden
                className="size-4 transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>

            <Link
              href={`/projects?sport=${sport.slug}`}
              className="group inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#0033B8] hover:underline sm:text-[15px]"
            >
              <span>See projects</span>
              <LuArrowRight
                aria-hidden
                className="size-4 transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
