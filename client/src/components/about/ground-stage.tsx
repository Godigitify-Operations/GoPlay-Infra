"use client";

import { useGSAP } from "@gsap/react";
import { useRef } from "react";
import { LuCheck, LuChevronRight } from "react-icons/lu";

import type { WorkStage } from "@/content/about";
import { gsap, MOTION } from "@/lib/gsap";
import { cn } from "@/lib/utils";

type GroundStageProps = {
  stage: WorkStage;
  beforeSrc: string;
  afterSrc: string;
  caption: string;
  inView: boolean;
  onHoverChange: (hovering: boolean) => void;
};

const SUPPLY_SAMPLES = [
  { name: "Artificial turf", kind: "turf" as const },
  { name: "Shock pad", kind: "pad" as const },
  { name: "Infill", kind: "infill" as const },
  { name: "Line paint", kind: "paint" as const },
] as const;

export function GroundStage({
  stage,
  beforeSrc,
  afterSrc,
  caption,
  inView,
  onHoverChange,
}: GroundStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);

  const isDesign = stage.key === "design";
  const isSupply = stage.key === "supply";
  const isBuild = stage.key === "build";
  const isCare = stage.key === "care";

  const afterClip = isBuild
    ? "inset(0 45% 0 0)"
    : isCare
      ? "inset(0 0% 0 0)"
      : "inset(0 100% 0 0)";

  // Per-stage entrance micro-motion whenever stage changes
  useGSAP(
    () => {
      const root = stageRef.current;
      if (!root) return;
      if (window.matchMedia(MOTION.reducedQuery).matches) return;

      if (isDesign) {
        const lines = root.querySelectorAll<SVGElement>("[data-gs-draw]");
        const pins = root.querySelectorAll<SVGElement>("[data-gs-pin]");
        if (lines.length) {
          gsap.fromTo(
            lines,
            { drawSVG: "0%" },
            { drawSVG: "100%", duration: 1.5, stagger: 0.08, ease: "power2.out" },
          );
        }
        if (pins.length) {
          gsap.fromTo(
            pins,
            { y: -18, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.45,
              stagger: 0.14,
              delay: 0.45,
              ease: "back.out(2)",
            },
          );
        }
      }

      if (isSupply) {
        const cards = root.querySelectorAll("[data-gs-sample]");
        if (cards.length) {
          gsap.fromTo(
            cards,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.5,
              stagger: 0.1,
              delay: 0.12,
              ease: "power3.out",
            },
          );
        }
      }

      if (isBuild) {
        const bar = root.querySelector("[data-gs-build-bar]");
        const items = root.querySelectorAll("[data-gs-build-item]");
        if (items.length) {
          gsap.fromTo(
            items,
            { x: -10, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              duration: 0.4,
              stagger: 0.1,
              delay: 0.15,
              ease: "power2.out",
            },
          );
        }
        if (bar) {
          gsap.fromTo(
            bar,
            { scaleX: 0 },
            { scaleX: 0.55, duration: 1.8, delay: 0.3, ease: "power2.out" },
          );
        }
      }

      if (isCare) {
        const checks = root.querySelectorAll("[data-gs-care-item]");
        if (checks.length) {
          gsap.fromTo(
            checks,
            { x: -10, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              duration: 0.4,
              stagger: 0.14,
              delay: 0.15,
              ease: "power2.out",
            },
          );
        }
      }
    },
    { scope: stageRef, dependencies: [stage.key] },
  );

  return (
    <div data-hww-paused={inView ? "false" : "true"}>
      <div
        ref={stageRef}
        role="img"
        aria-label={stage.sceneLabel}
        onPointerEnter={() => onHoverChange(true)}
        onPointerLeave={() => onHoverChange(false)}
        className="relative h-[300px] w-full overflow-hidden rounded-[24px] bg-[#142438] shadow-[0_24px_54px_-24px_rgba(20,36,56,0.38)] sm:h-[360px] lg:h-[430px] lg:rounded-[28px]"
      >
        {/* Base BEFORE photo (bare levelled site) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={beforeSrc}
          alt=""
          loading="lazy"
          draggable={false}
          className={cn(
            "about-stage-zoom absolute inset-0 h-full w-full object-cover object-center transition-[filter] duration-700 ease-out motion-reduce:!transition-none",
            isSupply ? "brightness-[0.58]" : "brightness-100",
          )}
        />

        {/* AFTER photo clipped left-to-right (Build: 55%, Care: 100%) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 transition-[clip-path] duration-[2200ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:!transition-none"
          style={{ clipPath: afterClip }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={afterSrc}
            alt=""
            loading="lazy"
            draggable={false}
            className="about-stage-zoom h-full w-full object-cover object-center"
          />
        </div>

        {/* Glowing white turf seam edge during Build */}
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-y-0 z-10 w-[3px] bg-white shadow-[0_0_16px_4px_rgba(255,255,255,0.85)] transition-opacity duration-500",
            isBuild ? "opacity-100" : "opacity-0",
          )}
          style={{ left: "55%" }}
        />

        {/* Legibility gradient */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-28 bg-gradient-to-t from-[#0B1626]/72 to-transparent"
        />

        {/* STAGE 01: DESIGN overlay */}
        {isDesign ? (
          <div className="pointer-events-none absolute inset-0 z-20">
            <svg
              viewBox="0 0 1200 720"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
              className="absolute inset-0 h-full w-full"
            >
              {/* Semi-transparent blue survey zone */}
              <polygon
                points="230,455 960,455 1130,618 75,618"
                fill="rgba(0, 169, 224, 0.2)"
                stroke="none"
              />
              {/* Boundary & lines */}
              <polygon
                data-gs-draw
                pathLength={1}
                points="230,455 960,455 1130,618 75,618"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3.5"
                strokeDasharray="10 8"
              />
              <line
                data-gs-draw
                pathLength={1}
                x1="595"
                y1="455"
                x2="595"
                y2="618"
                stroke="#FFFFFF"
                strokeWidth="3"
              />
              <ellipse
                data-gs-draw
                pathLength={1}
                cx="595"
                cy="536"
                rx="96"
                ry="34"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3"
              />

              {/* Yellow survey corner pins */}
              {[
                [230, 455],
                [960, 455],
                [75, 618],
                [1130, 618],
              ].map(([cx, cy]) => (
                <g key={`${cx}-${cy}`} data-gs-pin>
                  <path
                    d={`M${cx} ${cy} L${cx - 8} ${cy - 20} A9 9 0 1 1 ${cx + 8} ${cy - 20} Z`}
                    fill="#FFCC0D"
                    stroke="#0B1626"
                    strokeWidth="2"
                  />
                  <circle cx={cx} cy={cy - 21} r="3" fill="#0B1626" />
                </g>
              ))}
            </svg>

            {/* Top-right DRAWING glass card */}
            <div className="absolute top-3.5 right-3.5 hidden w-[210px] rounded-[16px] bg-white/94 p-3 text-[#142438] shadow-xl backdrop-blur-md sm:block lg:top-4 lg:right-4 lg:w-[228px] lg:p-3.5">
              <p className="text-[10px] font-bold tracking-[0.12em] text-[#0033B8] uppercase">
                Drawing
              </p>
              <p className="mt-1 text-center text-[9.5px] font-bold text-[#0033B8]">
                length &middot; width &middot; slope
              </p>
              <div className="mt-1 rounded-[8px] bg-[#1B9800] p-1.5">
                <svg viewBox="0 0 160 84" className="h-auto w-full" fill="none">
                  <rect
                    x="4"
                    y="4"
                    width="152"
                    height="76"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <line
                    x1="80"
                    y1="4"
                    x2="80"
                    y2="80"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx="80"
                    cy="42"
                    r="14"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                  <rect
                    x="4"
                    y="24"
                    width="20"
                    height="36"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                  <rect
                    x="136"
                    y="24"
                    width="20"
                    height="36"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                </svg>
              </div>
              <p className="mt-1.5 text-[11px] leading-[1.35] text-[#4A5B73]">
                Sizes, markings and drainage, shared before work starts.
              </p>
            </div>

            {/* Bottom-left status chips */}
            <div className="absolute bottom-3.5 left-3.5 flex flex-col gap-1.5 lg:bottom-4 lg:left-4">
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#0B1626]/82 px-3 py-1.5 text-[11.5px] font-semibold text-white backdrop-blur-sm">
                <span className="size-1.5 rounded-full bg-[#1B9800]" />
                Site visit done
              </span>
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#0B1626]/82 px-3 py-1.5 text-[11.5px] font-semibold text-white backdrop-blur-sm">
                <span className="size-1.5 rounded-full bg-[#FFCC0D]" />
                Levels and soil checked
              </span>
            </div>
          </div>
        ) : null}

        {/* STAGE 02: SUPPLY overlay */}
        {isSupply ? (
          <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-3.5 lg:p-4">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#0B1626]/82 px-3 py-1.5 text-[11.5px] font-semibold text-white backdrop-blur-sm">
              <span className="size-1.5 rounded-full bg-[#E8742A]" />
              Chosen for: football, all-weather play
            </span>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {SUPPLY_SAMPLES.map((sample, idx) => (
                <div
                  key={sample.name}
                  data-gs-sample
                  className={cn(
                    "overflow-hidden rounded-[14px] bg-white/95 p-1.5 text-[#142438] shadow-lg backdrop-blur-md",
                    idx >= 2 && "hidden sm:block",
                  )}
                >
                  <div className="h-[58px] w-full overflow-hidden rounded-[10px] lg:h-[68px]">
                    {sample.kind === "turf" ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={afterSrc}
                        alt=""
                        className="h-full w-full scale-150 object-cover"
                      />
                    ) : null}
                    {sample.kind === "pad" ? (
                      <div
                        className="h-full w-full"
                        style={{
                          backgroundColor: "#252D38",
                          backgroundImage:
                            "radial-gradient(rgba(255,255,255,0.22) 1.2px, transparent 1.2px)",
                          backgroundSize: "7px 7px",
                        }}
                      />
                    ) : null}
                    {sample.kind === "infill" ? (
                      <div
                        className="h-full w-full"
                        style={{
                          backgroundColor: "#D8BC8E",
                          backgroundImage:
                            "radial-gradient(rgba(110,80,40,0.3) 1px, transparent 1px), radial-gradient(rgba(255,245,220,0.5) 1px, transparent 1px)",
                          backgroundSize: "6px 6px, 9px 9px",
                          backgroundPosition: "0 0, 3px 4px",
                        }}
                      />
                    ) : null}
                    {sample.kind === "paint" ? (
                      <div className="relative flex h-full w-full items-center justify-center bg-[#F1F5F9]">
                        <span className="h-full w-3.5 -skew-x-12 bg-white shadow-xs" />
                        <span className="ml-2 h-full w-3.5 -skew-x-12 bg-[#FFCC0D]" />
                      </div>
                    ) : null}
                  </div>
                  <p className="mt-1.5 px-1 text-[11.5px] leading-tight font-bold text-[#142438]">
                    {sample.name}
                  </p>
                  <p className="px-1 pb-0.5 text-[10px] text-[#64748B]">
                    Sample
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* STAGE 03: BUILD overlay */}
        {isBuild ? (
          <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-3.5 lg:p-4">
            <div className="w-[218px] rounded-[16px] bg-white/95 p-3.5 text-[#142438] shadow-xl backdrop-blur-md lg:w-[244px]">
              <p className="text-[10px] font-bold tracking-[0.12em] text-[#1B9800] uppercase">
                Build progress
              </p>
              <ul className="mt-2.5 space-y-2 text-[12px] font-semibold">
                <li data-gs-build-item className="flex items-center gap-2">
                  <span className="flex size-4.5 shrink-0 items-center justify-center rounded-full bg-[#1B9800] text-white">
                    <LuCheck className="h-3 w-3" strokeWidth={3} />
                  </span>
                  <span>Base compacted</span>
                </li>
                <li data-gs-build-item className="flex items-center gap-2">
                  <span className="flex size-4.5 shrink-0 items-center justify-center rounded-full bg-[#1B9800] text-white">
                    <LuCheck className="h-3 w-3" strokeWidth={3} />
                  </span>
                  <span>Shock pad laid</span>
                </li>
                <li data-gs-build-item className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="flex size-4.5 shrink-0 items-center justify-center rounded-full bg-[#FFCC0D] text-[#142438]">
                      <LuChevronRight className="h-3 w-3" strokeWidth={3} />
                    </span>
                    <span>Turf being laid</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E3E9EF]">
                    <span
                      data-gs-build-bar
                      className="block h-full w-full origin-left rounded-full bg-[#1B9800]"
                      style={{ transform: "scaleX(0.55)" }}
                    />
                  </div>
                </li>
                <li
                  data-gs-build-item
                  className="flex items-center gap-2 text-[#94A3B8]"
                >
                  <span className="size-4.5 shrink-0 rounded-full bg-[#E3E9EF]" />
                  <span>Infill and lines</span>
                </li>
              </ul>
            </div>

            <span className="inline-flex w-fit items-center gap-2 self-center rounded-full bg-[#0B1626]/82 px-3.5 py-1.5 text-[11.5px] font-semibold text-white backdrop-blur-sm">
              <span className="size-1.5 rounded-full bg-white" />
              Turf rolling out &rarr;
            </span>
          </div>
        ) : null}

        {/* STAGE 04: CARE overlay */}
        {isCare ? (
          <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-3.5 lg:p-4">
            <div className="w-[196px] self-end rounded-[16px] bg-white/95 p-3.5 text-[#142438] shadow-xl backdrop-blur-md lg:w-[214px]">
              <p className="text-[10px] font-bold tracking-[0.12em] text-[#0089B8] uppercase">
                Care visit
              </p>
              <ul className="mt-2.5 space-y-2 text-[12px] font-semibold">
                {["Brushing", "Infill top-up", "Line and seam check"].map(
                  (item) => (
                    <li
                      key={item}
                      data-gs-care-item
                      className="flex items-center gap-2"
                    >
                      <span className="flex size-4.5 shrink-0 items-center justify-center rounded-full bg-[#00A9E0] text-[#0B1626]">
                        <LuCheck className="h-3 w-3" strokeWidth={3} />
                      </span>
                      <span>{item}</span>
                    </li>
                  ),
                )}
              </ul>
            </div>

            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#0B1626]/82 px-3 py-1.5 text-[11.5px] font-semibold text-white backdrop-blur-sm">
              <span className="size-1.5 rounded-full bg-[#00A9E0]" />
              Handover with care guide
            </span>
          </div>
        ) : null}
      </div>

      <p className="mt-2.5 text-[12px] text-[#64748B]">{caption}</p>
    </div>
  );
}
