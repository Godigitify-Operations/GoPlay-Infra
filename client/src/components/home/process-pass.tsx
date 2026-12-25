"use client";

import { useGSAP } from "@gsap/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  LuArrowLeft,
  LuArrowRight,
  LuCheck,
  LuPlay,
} from "react-icons/lu";

import { processSectionMeta, processSteps } from "@/content/home";
import { gsap, MOTION, ScrollTrigger } from "@/lib/gsap";
import { add, defaultReveal } from "@/lib/motion/reveal-presets";
import { useReveal } from "@/lib/motion/use-reveal";
import { cn } from "@/lib/utils";

const DESKTOP_W = 1200;
const DESKTOP_H = 260;

const DESKTOP_STOPS = [
  { x: 86, y: 196, labelPos: "bottom" as const },
  { x: 292, y: 74, labelPos: "top" as const },
  { x: 498, y: 186, labelPos: "bottom" as const },
  { x: 704, y: 78, labelPos: "top" as const },
  { x: 910, y: 190, labelPos: "bottom" as const },
  { x: 1114, y: 80, labelPos: "top" as const },
] as const;

function buildSmoothPath(points: ReadonlyArray<{ x: number; y: number }>, vertical = false): string {
  if (!points.length) return "";
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    if (vertical) {
      const dy = (p1.y - p0.y) * 0.5;
      d += ` C ${p0.x} ${p0.y + dy}, ${p1.x} ${p1.y - dy}, ${p1.x} ${p1.y}`;
    } else {
      const dx = (p1.x - p0.x) * 0.48;
      d += ` C ${p0.x + dx} ${p0.y}, ${p1.x - dx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
  }
  return d;
}

const DESKTOP_PATH_D = buildSmoothPath(DESKTOP_STOPS, false);

const MOBILE_W = 64;
const MOBILE_H = 440;
const MOBILE_STOPS = [
  { x: 28, y: 30 },
  { x: 36, y: 106 },
  { x: 28, y: 182 },
  { x: 36, y: 258 },
  { x: 28, y: 334 },
  { x: 36, y: 410 },
] as const;
const MOBILE_PATH_D = buildSmoothPath(MOBILE_STOPS, true);

function findProgressAtX(path: SVGPathElement, targetX: number, total: number): number {
  let lo = 0;
  let hi = total;
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    const pt = path.getPointAtLength(mid);
    if (pt.x < targetX) lo = mid;
    else hi = mid;
  }
  return ((lo + hi) / 2) / total;
}

function nearestIndex(arr: number[], value: number): number {
  let best = 0;
  let bestDist = Infinity;
  for (let i = 0; i < arr.length; i++) {
    const d = Math.abs(arr[i] - value);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  }
  return best;
}

function FootballIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={cn("h-7 w-7", className)}
    >
      <circle cx="16" cy="16" r="14.5" fill="#FFFFFF" stroke="#142438" strokeWidth="1.6" />
      <polygon
        points="16,9 21.5,13 19.4,19.5 12.6,19.5 10.5,13"
        fill="#142438"
      />
      <line x1="16" y1="9" x2="16" y2="2" stroke="#142438" strokeWidth="1.6" />
      <line x1="21.5" y1="13" x2="29" y2="10.5" stroke="#142438" strokeWidth="1.6" />
      <line x1="19.4" y1="19.5" x2="25" y2="27" stroke="#142438" strokeWidth="1.6" />
      <line x1="12.6" y1="19.5" x2="7" y2="27" stroke="#142438" strokeWidth="1.6" />
      <line x1="10.5" y1="13" x2="3" y2="10.5" stroke="#142438" strokeWidth="1.6" />
    </svg>
  );
}

const pitchBgStyle = {
  backgroundColor: "#0E6B1E",
  backgroundImage:
    "repeating-linear-gradient(90deg, rgba(255,255,255,0.038) 0px, rgba(255,255,255,0.038) 120px, transparent 120px, transparent 240px)",
} as const;

export function ProcessPass() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const desktopPathRef = useRef<SVGPathElement>(null);
  const desktopBallRef = useRef<SVGGElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const stopsAtRef = useRef<number[]>([0, 0.2, 0.4, 0.6, 0.8, 1]);
  const isPinnedRef = useRef(false);
  const autoTimerRef = useRef<number | null>(null);
  const userTappedRef = useRef(false);

  const [step, setStep] = useState(0);

  const totalSteps = processSteps.length;
  const activeStep = processSteps[step] ?? processSteps[0];

  const stopAutoPlay = useCallback(() => {
    if (autoTimerRef.current !== null) {
      window.clearInterval(autoTimerRef.current);
      autoTimerRef.current = null;
    }
  }, []);

  const runMobileAutoPlay = useCallback(
    (fromStart = false) => {
      if (window.matchMedia(MOTION.desktopQuery).matches) return;
      if (window.matchMedia(MOTION.reducedQuery).matches) return;
      stopAutoPlay();
      if (fromStart) {
        setStep(0);
      }
      autoTimerRef.current = window.setInterval(() => {
        setStep((prev) => {
          if (prev >= totalSteps - 1) {
            stopAutoPlay();
            return totalSteps - 1;
          }
          return prev + 1;
        });
      }, 1450);
    },
    [stopAutoPlay, totalSteps],
  );

  useEffect(() => {
    return () => stopAutoPlay();
  }, [stopAutoPlay]);

  // Entrance reveal (first view only)
  useReveal(sectionRef, {
    build: (tl, q, ctx) => {
      defaultReveal(tl, q, ctx);
      add(
        tl,
        q('[data-pp="dash-path"]'),
        { drawSVG: "0%", opacity: 1 },
        { drawSVG: "100%", duration: 1.35, ease: "power2.out" },
        0.25,
      );
      add(
        tl,
        q('[data-pp="stop"]'),
        { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.45, stagger: 0.09, ease: "back.out(2)" },
        0.35,
      );
      add(
        tl,
        q('[data-pp="detail-card"]'),
        { y: 22, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, ease: "power3.out" },
        0.55,
      );
    },
    afterReveal: () => {
      if (!userTappedRef.current && !window.matchMedia(MOTION.desktopQuery).matches) {
        runMobileAutoPlay(true);
      }
    },
  });

  // Desktop pinned scroll-driven MotionPath ball
  useGSAP(
    () => {
      const pinEl = pinRef.current;
      const pathEl = desktopPathRef.current;
      const ballEl = desktopBallRef.current;
      if (!pinEl || !pathEl || !ballEl) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop: MOTION.desktopQuery,
          motion: "(prefers-reduced-motion: no-preference)",
        },
        (ctx) => {
          const { desktop, motion } = ctx.conditions as {
            desktop: boolean;
            motion: boolean;
          };

          if (!desktop || !motion) {
            isPinnedRef.current = false;
            scrollTriggerRef.current = null;
            return;
          }

          isPinnedRef.current = true;
          const total = pathEl.getTotalLength();
          const stopsAt = DESKTOP_STOPS.map((pt, i) =>
            i === 0
              ? 0
              : i === DESKTOP_STOPS.length - 1
                ? 1
                : findProgressAtX(pathEl, pt.x, total),
          );
          stopsAtRef.current = stopsAt;

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: pinEl,
              start: "top 65px",
              end: "+=240%",
              pin: true,
              pinSpacing: true,
              scrub: 0.6,
              snap: {
                snapTo: stopsAt,
                duration: { min: 0.25, max: 0.5 },
                ease: "power1.inOut",
              },
              onUpdate: (self) => {
                const idx = nearestIndex(stopsAt, self.progress);
                setStep((prev) => (prev === idx ? prev : idx));
              },
            },
          });

          scrollTriggerRef.current = tl.scrollTrigger ?? null;

          tl.to(ballEl, {
            motionPath: {
              path: pathEl,
              align: pathEl,
              alignOrigin: [0.5, 0.5],
            },
            rotation: 720,
            ease: "none",
          });

          return () => {
            tl.scrollTrigger?.kill();
            tl.kill();
            scrollTriggerRef.current = null;
            isPinnedRef.current = false;
          };
        },
      );

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  // Subtle detail card content swap when step changes
  useGSAP(
    () => {
      const card = cardRef.current;
      if (!card) return;
      if (window.matchMedia(MOTION.reducedQuery).matches) return;
      const items = card.querySelectorAll("[data-pp-in]");
      if (!items.length) return;
      gsap.fromTo(
        items,
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.35,
          stagger: 0.05,
          ease: "power3.out",
        },
      );
    },
    { scope: cardRef, dependencies: [step] },
  );

  const goToStep = (targetIdx: number) => {
    const clamped = Math.max(0, Math.min(totalSteps - 1, targetIdx));
    userTappedRef.current = true;
    stopAutoPlay();
    setStep(clamped);

    const st = scrollTriggerRef.current;
    if (isPinnedRef.current && st) {
      const progress = stopsAtRef.current[clamped] ?? clamped / (totalSteps - 1);
      const targetY = st.start + (st.end - st.start) * progress;
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  const handlePlay = () => {
    userTappedRef.current = true;
    stopAutoPlay();

    const st = scrollTriggerRef.current;
    if (isPinnedRef.current && st) {
      setStep(0);
      window.scrollTo({ top: st.start, behavior: "smooth" });
      window.setTimeout(() => {
        window.scrollTo({ top: st.end, behavior: "smooth" });
      }, 450);
      return;
    }

    runMobileAutoPlay(true);
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    idx: number,
  ) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      goToStep(Math.min(totalSteps - 1, idx + 1));
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      goToStep(Math.max(0, idx - 1));
    } else if (event.key === "Home") {
      event.preventDefault();
      goToStep(0);
    } else if (event.key === "End") {
      event.preventDefault();
      goToStep(totalSteps - 1);
    }
  };

  const activeDesktopPt = DESKTOP_STOPS[step] ?? DESKTOP_STOPS[0];

  return (
    <section
      ref={sectionRef}
      data-section="12"
      data-name="How it works"
      data-theme="dark"
      data-minute="62"
      data-reveal-section
      id="how-it-works"
      aria-labelledby="process-pass-heading"
      className="relative overflow-x-clip text-white"
      style={pitchBgStyle}
    >
      <div
        ref={pinRef}
        className="relative mx-auto max-w-[1328px] px-5 py-9 md:px-10 md:py-10 lg:px-14 lg:py-11"
      >
        {/* Faint halfway line & centre circle behind the pitch path */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 hidden -translate-x-1/2 -translate-y-1/2 lg:block"
        >
          <div className="h-[340px] w-[1px] bg-white/14" />
          <div className="absolute top-1/2 left-1/2 size-[190px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/14" />
          <div className="absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/20" />
        </div>

        {/* Header row */}
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div
              data-reveal="eyebrow"
              className="flex items-center gap-3 text-[12px] font-semibold tracking-[0.14em] uppercase"
            >
              <span className="rounded-full border border-white/45 px-2.5 py-0.5 text-[11px] font-bold text-white">
                {processSectionMeta.pill}
              </span>
              <span className="text-[#BFE6B5]">{processSectionMeta.eyebrow}</span>
            </div>

            <h2
              id="process-pass-heading"
              data-reveal="heading"
              className="mt-3 text-[36px] leading-[1.05] font-bold tracking-[-0.035em] text-white md:text-[46px] lg:text-[50px]"
            >
              {processSectionMeta.line1}
              <br />
              {processSectionMeta.line2}
            </h2>
          </div>

          <div className="flex max-w-[440px] flex-col gap-4 lg:flex-row lg:items-center lg:gap-5">
            <p
              data-reveal="text"
              className="text-[14.5px] leading-[1.5] text-[#D9F0D2] md:text-[15.5px]"
            >
              {processSectionMeta.sub}
            </p>

            {/* Controls */}
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                aria-label="Previous step"
                disabled={step === 0}
                onClick={() => goToStep(step - 1)}
                className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:bg-white hover:text-[#0E6B1E] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#FFCC0D] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <LuArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                aria-label="Next step"
                disabled={step === totalSteps - 1}
                onClick={() => goToStep(step + 1)}
                className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:bg-white hover:text-[#0E6B1E] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#FFCC0D] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <LuArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handlePlay}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[#FFCC0D] px-4 text-[13.5px] font-bold text-[#142438] transition-transform hover:scale-[1.03] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-white"
              >
                <LuPlay className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>Play</span>
              </button>
            </div>
          </div>
        </div>

        {/* Desktop horizontal pitch path */}
        <div className="relative z-10 mt-6 hidden h-[260px] lg:block">
          <svg
            viewBox={`0 0 ${DESKTOP_W} ${DESKTOP_H}`}
            className="h-full w-full overflow-visible"
            aria-hidden="true"
          >
            {/* Faint solid backing line */}
            <path
              d={DESKTOP_PATH_D}
              fill="none"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="2.5"
            />
            {/* Animated dashed pass curve */}
            <path
              ref={desktopPathRef}
              id="pass-path"
              data-pp="dash-path"
              pathLength={1}
              d={DESKTOP_PATH_D}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeDasharray="2 12"
              strokeLinecap="round"
            />
            {/* MotionPath ball (hidden under reduced motion where CSS positions it on the stop) */}
            <g
              ref={desktopBallRef}
              data-ball
              transform={`translate(${activeDesktopPt.x}, ${activeDesktopPt.y})`}
              className="motion-reduce:hidden"
            >
              <g transform="translate(-14, -14)">
                <FootballIcon />
              </g>
            </g>
          </svg>

          {/* 6 interactive stops placed at exact curve coordinates */}
          <ol className="pointer-events-none absolute inset-0" aria-label="Project process steps">
            {processSteps.map((s, idx) => {
              const pt = DESKTOP_STOPS[idx];
              const isCurrent = idx === step;
              const isDone = idx < step;

              return (
                <li
                  key={s.name}
                  className="pointer-events-auto absolute"
                  style={{
                    left: `${(pt.x / DESKTOP_W) * 100}%`,
                    top: `${(pt.y / DESKTOP_H) * 100}%`,
                    transform: "translate(-50%, -50%)",
                  }}
                >
                  <button
                    type="button"
                    data-pp="stop"
                    aria-current={isCurrent ? "step" : undefined}
                    onClick={() => goToStep(idx)}
                    onKeyDown={(e) => handleKeyDown(e, idx)}
                    className="group relative flex cursor-pointer items-center justify-center rounded-full focus-visible:outline-[3px] focus-visible:outline-offset-[6px] focus-visible:outline-[#FFCC0D]"
                  >
                    <span
                      className={cn(
                        "flex size-[44px] items-center justify-center rounded-full text-[15px] font-bold transition-transform duration-300",
                        isCurrent
                          ? "scale-[1.18] bg-[#0E6B1E]/95 ring-[3px] ring-[#FFCC0D] shadow-[0_0_20px_rgba(255,204,13,0.65)]"
                          : isDone
                            ? "bg-white text-[#0E6B1E] hover:scale-105"
                            : "border-2 border-white/65 bg-[#0E6B1E] text-white hover:border-white",
                      )}
                    >
                      {isCurrent ? (
                        <FootballIcon className="hidden h-6 w-6 motion-reduce:block" />
                      ) : (
                        idx + 1
                      )}
                    </span>

                    <span
                      className={cn(
                        "absolute left-1/2 -translate-x-1/2 text-[14.5px] font-semibold whitespace-nowrap transition-colors",
                        pt.labelPos === "top" ? "bottom-full mb-3.5" : "top-full mt-3.5",
                        isCurrent ? "text-[#FFCC0D]" : "text-white",
                      )}
                    >
                      {s.name}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Mobile / tablet vertical path */}
        <div className="relative z-10 mt-6 h-[440px] lg:hidden">
          <svg
            viewBox={`0 0 ${MOBILE_W} ${MOBILE_H}`}
            className="absolute top-0 left-0 h-full w-16 overflow-visible"
            aria-hidden="true"
          >
            <path
              d={MOBILE_PATH_D}
              fill="none"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="2.5"
            />
            <path
              data-pp="dash-path"
              pathLength={1}
              d={MOBILE_PATH_D}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeDasharray="2 11"
              strokeLinecap="round"
            />
          </svg>

          <ol className="relative h-full" aria-label="Project process steps">
            {processSteps.map((s, idx) => {
              const pt = MOBILE_STOPS[idx];
              const isCurrent = idx === step;
              const isDone = idx < step;

              return (
                <li
                  key={s.name}
                  className="absolute right-0 left-0"
                  style={{
                    top: `${(pt.y / MOBILE_H) * 100}%`,
                    transform: "translateY(-50%)",
                  }}
                >
                  <button
                    type="button"
                    data-pp="stop"
                    aria-current={isCurrent ? "step" : undefined}
                    onClick={() => goToStep(idx)}
                    onKeyDown={(e) => handleKeyDown(e, idx)}
                    className="flex w-full cursor-pointer items-center gap-4 text-left focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#FFCC0D]"
                  >
                    <span
                      style={{
                        transform: `translateX(${pt.x - 21}px)`,
                      }}
                      className={cn(
                        "flex size-[42px] shrink-0 items-center justify-center rounded-full text-[14.5px] font-bold transition-colors",
                        isCurrent
                          ? "scale-110 bg-[#0E6B1E] ring-[3px] ring-[#FFCC0D] shadow-[0_0_18px_rgba(255,204,13,0.65)]"
                          : isDone
                            ? "bg-white text-[#0E6B1E]"
                            : "border-2 border-white/65 bg-[#0E6B1E] text-white",
                      )}
                    >
                      {isCurrent ? <FootballIcon className="h-6 w-6" /> : idx + 1}
                    </span>

                    <span
                      className={cn(
                        "ml-5 text-[16px] font-bold",
                        isCurrent ? "text-[#FFCC0D]" : "text-white",
                      )}
                    >
                      {s.name}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* White detail card */}
        <div
          ref={cardRef}
          data-pp="detail-card"
          aria-live="polite"
          className="relative z-10 mt-6 rounded-[22px] bg-white px-5 py-4 text-[#142438] shadow-[0_20px_50px_rgba(4,42,10,0.3)] md:px-7 md:py-5"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
            {/* Step number + name */}
            <div data-pp-in className="flex shrink-0 items-center gap-4">
              <span className="text-[46px] leading-none font-bold tracking-[-0.03em] text-[#1B9800] tabular-nums md:text-[54px]">
                {String(step + 1).padStart(2, "0")}
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-[22px] leading-tight font-bold text-[#142438] md:text-[25px]">
                    {activeStep.name}
                  </h3>
                  {activeStep.tag ? (
                    <span className="rounded-full bg-[#FFCC0D] px-2.5 py-0.5 text-[11px] font-bold text-[#142438]">
                      {activeStep.tag}
                    </span>
                  ) : null}
                </div>
                <p className="mt-0.5 text-[12.5px] font-medium text-[#4A5B73]">
                  Step {step + 1} of {totalSteps}
                </p>
              </div>
            </div>

            {/* Description */}
            <p
              data-pp-in
              className="max-w-[460px] flex-1 text-[14.5px] leading-[1.55] text-[#4A5B73] md:text-[16px]"
            >
              {activeStep.text}
            </p>

            {/* You get pill box */}
            <div
              data-pp-in
              className="flex shrink-0 items-center gap-3 rounded-[14px] bg-[#E8F5E3] px-4 py-3"
            >
              <span
                aria-hidden="true"
                className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#1B9800] text-white"
              >
                <LuCheck className="h-4 w-4" strokeWidth={3} />
              </span>
              <div>
                <p className="text-[10px] font-bold tracking-[0.1em] text-[#1B9800] uppercase">
                  You get
                </p>
                <p className="text-[14px] font-bold text-[#142438]">
                  {activeStep.get}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer note + CTA */}
        <div className="relative z-10 mt-5 flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[14.5px] text-[#D9F0D2]">
            {processSectionMeta.footerNote}
          </p>

          <Link
            href={processSectionMeta.ctaHref}
            className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-[12px] bg-white px-5 text-[14px] font-bold text-[#142438] transition-colors hover:bg-[#FFCC0D] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#FFCC0D] sm:w-auto"
          >
            <span>{processSectionMeta.ctaLabel}</span>
            <LuArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
