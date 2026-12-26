"use client";

import { useGSAP } from "@gsap/react";
import { useEffect, useRef, useState } from "react";
import { LuArrowLeft, LuArrowRight } from "react-icons/lu";

import { scrollToEl } from "@/components/motion/smooth-scroll";
import { storyChapters, storyIntro, storyMeta } from "@/content/about";
import { gsap, MOTION, ScrollTrigger } from "@/lib/gsap";
import { useReveal } from "@/lib/motion/use-reveal";
import { cn } from "@/lib/utils";

import { LineMarker } from "./line-marker";
import { YearOdometer } from "./year-odometer";

const STEP_X = 440;
const ANCHOR_X = 300;
const START_LINE_OFFSET = 110;
const TOTAL_CHAPTERS = storyChapters.length;
const TOTAL_TRAVEL = (TOTAL_CHAPTERS - 1) * STEP_X;
const TOTAL_PAINT_W = START_LINE_OFFSET + TOTAL_TRAVEL;
const PAINT_SCALE_START = START_LINE_OFFSET / TOTAL_PAINT_W;

const INTRO_WORDS = storyIntro.split(" ");

export function StoryTrack() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinWrapRef = useRef<HTMLDivElement>(null);
  const desktopRailRef = useRef<HTMLDivElement>(null);
  const desktopPaintRef = useRef<HTMLSpanElement>(null);
  const desktopProgressRef = useRef<HTMLSpanElement>(null);
  const mobileWrapRef = useRef<HTMLDivElement>(null);
  const mobilePaintRef = useRef<HTMLSpanElement>(null);
  const mobileMachineRef = useRef<HTMLDivElement>(null);
  const mobileRowRefs = useRef<Array<HTMLLIElement | null>>([]);
  const stRef = useRef<ScrollTrigger | null>(null);
  const isPinnedRef = useRef(false);
  const moveTimerRef = useRef<number | null>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const [isMoving, setIsMoving] = useState(false);

  const activeChapter = storyChapters[activeIdx] ?? storyChapters[0];
  const odometerLabel =
    activeChapter.label.toLowerCase() === "today"
      ? "Today"
      : `Chapter ${String(activeIdx + 1).padStart(2, "0")}`;

  useEffect(() => {
    return () => {
      if (moveTimerRef.current !== null) {
        window.clearTimeout(moveTimerRef.current);
      }
    };
  }, []);

  // Section entrance (once per page view, start "top 85%")
  useReveal(sectionRef, {
    build: (tl, q) => {
      const pill = q('[data-st="pill"]');
      const heading = q('[data-st="heading"]');
      const track = q('[data-st="track"]');
      const words = q('[data-st="word"]');

      if (pill.length) {
        tl.fromTo(
          pill,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" },
          0,
        );
      }
      if (heading.length) {
        tl.fromTo(
          heading,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
          0.12,
        );
      }
      if (track.length) {
        tl.fromTo(
          track,
          { opacity: 0, x: 96 },
          { opacity: 1, x: 0, duration: 0.75, ease: "power3.out" },
          0.35,
        );
      }
      if (words.length) {
        tl.fromTo(
          words,
          { color: "rgba(255,255,255,0.22)" },
          {
            color: "rgba(255,255,255,1)",
            duration: 0.35,
            stagger: 0.04,
            ease: "power2.out",
          },
          0.55,
        );
      }
    },
  });

  // Desktop pinned horizontal journey (Full mode) + Mobile vertical scrub (Light mode)
  useGSAP(
    () => {
      const section = sectionRef.current;
      const pinEl = pinWrapRef.current;
      const rail = desktopRailRef.current;
      const paint = desktopPaintRef.current;
      const progressBar = desktopProgressRef.current;
      const mobileWrap = mobileWrapRef.current;
      const mobilePaint = mobilePaintRef.current;
      const mobileMachine = mobileMachineRef.current;
      if (!section) return;

      const mm = gsap.matchMedia();

      // Desktop pinned horizontal track
      mm.add(
        {
          desktop: "(min-width: 1024px) and (pointer: fine)",
          motion: "(prefers-reduced-motion: no-preference)",
        },
        (ctx) => {
          const { desktop, motion } = ctx.conditions as {
            desktop: boolean;
            motion: boolean;
          };

          if (!desktop || !motion || !pinEl || !rail || !paint) {
            isPinnedRef.current = false;
            stRef.current = null;
            return;
          }

          isPinnedRef.current = true;
          gsap.set(paint, { scaleX: PAINT_SCALE_START });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: pinEl,
              start: "top 64px",
              end: () => `+=${(TOTAL_CHAPTERS - 1) * window.innerHeight * 0.65}`,
              pin: true,
              pinSpacing: true,
              scrub: 0.8,
              snap: {
                snapTo: 1 / Math.max(1, TOTAL_CHAPTERS - 1),
                duration: 0.45,
                ease: "power2.inOut",
              },
              onUpdate: (self) => {
                const idx = Math.round(self.progress * (TOTAL_CHAPTERS - 1));
                setActiveIdx((prev) => (prev === idx ? prev : idx));

                setIsMoving(true);
                if (moveTimerRef.current !== null) {
                  window.clearTimeout(moveTimerRef.current);
                }
                moveTimerRef.current = window.setTimeout(() => {
                  setIsMoving(false);
                }, 180);
              },
            },
          });

          stRef.current = tl.scrollTrigger ?? null;

          tl.to(rail, { x: -TOTAL_TRAVEL, ease: "none" }, 0).to(
            paint,
            { scaleX: 1, ease: "none" },
            0,
          );

          if (progressBar) {
            tl.fromTo(
              progressBar,
              { scaleX: 1 / TOTAL_CHAPTERS },
              { scaleX: 1, ease: "none" },
              0,
            );
          }

          return () => {
            tl.scrollTrigger?.kill();
            tl.kill();
            stRef.current = null;
            isPinnedRef.current = false;
          };
        },
      );

      // Mobile / touch vertical track scrub (no pin)
      mm.add(
        {
          mobileOrTouch: "(max-width: 1023px), (pointer: coarse)",
          motion: "(prefers-reduced-motion: no-preference)",
        },
        (ctx) => {
          const { mobileOrTouch, motion } = ctx.conditions as {
            mobileOrTouch: boolean;
            motion: boolean;
          };
          if (!mobileOrTouch || !motion || !mobileWrap || !mobilePaint) return;

          gsap.fromTo(
            mobilePaint,
            { scaleY: 0.08, transformOrigin: "50% 0%" },
            {
              scaleY: 1,
              ease: "none",
              scrollTrigger: {
                trigger: mobileWrap,
                start: "top 65%",
                end: "bottom 55%",
                scrub: 0.4,
                onUpdate: (self) => {
                  if (mobileMachine) {
                    const maxY = Math.max(0, mobileWrap.offsetHeight - 48);
                    gsap.set(mobileMachine, { y: self.progress * maxY });
                  }
                  const idx = Math.min(
                    TOTAL_CHAPTERS - 1,
                    Math.max(
                      0,
                      Math.round(self.progress * (TOTAL_CHAPTERS - 1)),
                    ),
                  );
                  setActiveIdx((prev) => (prev === idx ? prev : idx));
                },
              },
            },
          );
        },
      );

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  // Sync non-pinned desktop step controls (reduced motion or fallback)
  useGSAP(
    () => {
      if (isPinnedRef.current) return;
      const rail = desktopRailRef.current;
      const paint = desktopPaintRef.current;
      const progressBar = desktopProgressRef.current;
      if (!rail || !paint) return;

      const reduced = window.matchMedia(MOTION.reducedQuery).matches;
      const targetX = -activeIdx * STEP_X;
      const targetScale =
        (START_LINE_OFFSET + activeIdx * STEP_X) / TOTAL_PAINT_W;
      const progScale = (activeIdx + 1) / TOTAL_CHAPTERS;

      if (reduced) {
        gsap.set(rail, { x: targetX });
        gsap.set(paint, { scaleX: targetScale });
        if (progressBar) gsap.set(progressBar, { scaleX: progScale });
      } else {
        gsap.to(rail, { x: targetX, duration: 0.55, ease: "power3.inOut" });
        gsap.to(paint, {
          scaleX: targetScale,
          duration: 0.55,
          ease: "power3.inOut",
        });
        if (progressBar) {
          gsap.to(progressBar, {
            scaleX: progScale,
            duration: 0.45,
            ease: "power2.out",
          });
        }
      }
    },
    { scope: sectionRef, dependencies: [activeIdx] },
  );

  const goToChapter = (idx: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_CHAPTERS - 1, idx));
    const st = stRef.current;

    if (isPinnedRef.current && st) {
      const progress = clamped / Math.max(1, TOTAL_CHAPTERS - 1);
      const targetY = st.start + (st.end - st.start) * progress;
      if (window.__lenis) {
        window.__lenis.scrollTo(targetY);
      } else {
        window.scrollTo({ top: targetY, behavior: "smooth" });
      }
      return;
    }

    setActiveIdx(clamped);
    const mobileRow = mobileRowRefs.current[clamped];
    if (mobileRow && window.matchMedia("(max-width: 1023px)").matches) {
      scrollToEl(mobileRow, -140);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="our-story"
      data-section="02"
      data-name="Our story"
      data-theme="dark"
      data-thread="02"
      data-reveal-section
      aria-labelledby="about-story-heading"
      className="relative overflow-x-clip bg-[#0B1626] text-white"
    >
      <div
        ref={pinWrapRef}
        className="relative w-full py-10 lg:py-10"
      >
        {/* Header block */}
        <div className="mx-auto w-full max-w-[1328px] px-4 sm:px-6 lg:px-14">
          {storyMeta.isSample ? (
            <div className="mb-2 flex justify-end lg:mb-0">
              <span className="inline-flex items-center rounded-full border border-dashed border-white/25 bg-white/[0.04] px-3 py-1 text-[11px] font-semibold tracking-[0.04em] text-[#9FB3C8]">
                {storyMeta.sampleBadge}
              </span>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.45fr_0.9fr] lg:items-end lg:gap-10">
            {/* Left: pill, H2, word-by-word intro */}
            <div>
              <p
                data-st="pill"
                className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/[0.04] px-3.5 py-1 text-[11.5px] font-bold tracking-[0.08em] text-white uppercase"
              >
                <span className="text-[#FFCC0D]">{storyMeta.number}</span>
                <span>{storyMeta.eyebrow}</span>
              </p>

              <h2
                id="about-story-heading"
                data-st="heading"
                className="mt-3 text-[32px] leading-[1.06] font-extrabold tracking-[-0.035em] text-white sm:text-[38px] lg:text-[44px]"
              >
                {storyMeta.headingLine1}
                <br />
                <span className="text-[#9FB3C8]">{storyMeta.headingLine2}</span>
              </h2>

              <p className="mt-3 max-w-[600px] text-[15px] leading-[1.55] font-semibold text-white sm:text-[16px] lg:text-[16.5px]">
                {INTRO_WORDS.map((word, idx) => (
                  <span key={`${word}-${idx}`}>
                    <span data-st="word" className="transition-colors">
                      {word}
                    </span>
                    {idx < INTRO_WORDS.length - 1 ? " " : ""}
                  </span>
                ))}
              </p>
            </div>

            {/* Right: outlined rolling year odometer */}
            {storyMeta.showYears ? (
              <YearOdometer
                year={activeChapter.year}
                label={odometerLabel}
                className="lg:justify-self-end"
              />
            ) : null}
          </div>
        </div>

        {/* DESKTOP: full-bleed horizontal PU running track + chapter cards */}
        <div
          data-st="track"
          className="relative mt-5 hidden w-full overflow-hidden lg:block"
        >
          {/* Fixed viewport-anchored line-marking machine on lane 1 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[9px] z-30"
            style={{ left: `${ANCHOR_X - 24}px` }}
          >
            <div
              className="about-machine-bob"
              data-moving={isMoving ? "true" : "false"}
            >
              <LineMarker className="h-[38px] w-[44px] drop-shadow-[0_6px_12px_rgba(11,22,38,0.45)]" />
            </div>
          </div>

          {/* Horizontal rail translating track + posts + cards in exact lockstep */}
          <div
            ref={desktopRailRef}
            className="relative will-change-transform"
            style={{
              width: `${ANCHOR_X + TOTAL_CHAPTERS * STEP_X + 600}px`,
            }}
          >
            {/* Track band (PU red, 4 lanes, rubber grain) */}
            <div
              data-thread-anchor="02"
              aria-hidden="true"
              className="relative mt-[26px] h-[144px] w-full"
            >
              <div className="about-track-surface relative h-full w-full">
                {/* Lane numbers 1-4 */}
                <div
                  className="pointer-events-none absolute inset-y-0 flex flex-col justify-around py-1 text-[17px] font-extrabold text-white/85"
                  style={{ left: `${ANCHOR_X - 165}px` }}
                >
                  <span>1</span>
                  <span>2</span>
                  <span>3</span>
                  <span>4</span>
                </div>

                {/* 4 lane divider lines */}
                {[25, 50, 75].map((pct) => (
                  <span
                    key={pct}
                    className="pointer-events-none absolute inset-x-0 h-[1.5px] bg-white/35"
                    style={{ top: `${pct}%` }}
                  />
                ))}

                {/* Chequered start line */}
                <span
                  className="about-start-chequered pointer-events-none absolute inset-y-0 w-[10px]"
                  style={{ left: `${ANCHOR_X - START_LINE_OFFSET - 5}px` }}
                />

                {/* Glowing white painted line along lane 1 */}
                <span
                  ref={desktopPaintRef}
                  className="pointer-events-none absolute h-[5px] origin-left rounded-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.85)] will-change-transform"
                  style={{
                    top: "12.5%",
                    marginTop: "-2.5px",
                    left: `${ANCHOR_X - START_LINE_OFFSET}px`,
                    width: `${TOTAL_PAINT_W}px`,
                    transform: `scaleX(${PAINT_SCALE_START})`,
                  }}
                />
              </div>

              {/* Vertical chapter posts + Sun Yellow flags */}
              {storyChapters.map((ch, idx) => {
                const isReached = idx <= activeIdx;
                const isCurrent = idx === activeIdx;
                const x = ANCHOR_X + idx * STEP_X;

                return (
                  <div
                    key={`post-${ch.label}`}
                    className="pointer-events-none absolute top-[-30px] bottom-[-6px]"
                    style={{ left: `${x}px` }}
                  >
                    {/* Flag pennant above track */}
                    <div
                      className={cn(
                        "flex h-[24px] items-center rounded-r-[4px] bg-[#FFCC0D] pr-3 pl-2 text-[11px] font-extrabold text-[#142438] shadow-sm transition-[opacity,transform] duration-300",
                        isCurrent
                          ? "scale-105 opacity-100"
                          : isReached
                            ? "scale-100 opacity-85"
                            : "scale-95 opacity-35",
                      )}
                    >
                      {ch.label}
                    </div>

                    {/* Thin vertical white post across track */}
                    <span
                      className={cn(
                        "block h-[calc(100%-24px)] w-[2px] transition-opacity duration-300",
                        isReached ? "bg-white/95" : "bg-white/30",
                      )}
                    />
                  </div>
                );
              })}
            </div>

            {/* Chapter cards aligned under each post (semantic <ol>) */}
            <ol
              aria-label="GoPlay Infra story milestones"
              className="relative mt-4 h-[212px]"
            >
              {storyChapters.map((ch, idx) => {
                const isCurrent = idx === activeIdx;
                const x = ANCHOR_X - 24 + idx * STEP_X;

                return (
                  <li
                    key={ch.label}
                    className="absolute top-0 w-[392px]"
                    style={{ left: `${x}px` }}
                  >
                    <button
                      type="button"
                      onClick={() => goToChapter(idx)}
                      aria-current={isCurrent ? "step" : undefined}
                      className={cn(
                        "flex w-full cursor-pointer flex-col overflow-hidden rounded-[20px] border bg-[#13233A] text-left transition-[opacity,transform,border-color,box-shadow] duration-400 ease-out focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#FFCC0D]",
                        isCurrent
                          ? "translate-y-0 scale-100 border-[#FFCC0D]/55 opacity-100 shadow-[0_24px_48px_-20px_rgba(0,0,0,0.65)]"
                          : "translate-y-2 scale-[0.95] border-white/10 opacity-35 hover:opacity-65",
                      )}
                    >
                      <div className="relative h-[96px] w-full overflow-hidden bg-[#0B1626]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={ch.photo}
                          alt={ch.photoAlt}
                          loading="lazy"
                          className="h-full w-full object-cover object-center"
                        />
                      </div>

                      <div className="p-3.5">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-bold tracking-[0.1em] uppercase">
                          <span className="text-[#FFCC0D]">{ch.label}</span>
                          <span className="text-[#7F93A8]">
                            Chapter {String(idx + 1).padStart(2, "0")}
                          </span>
                        </div>
                        <h3 className="mt-1 text-[18.5px] leading-tight font-extrabold text-white">
                          {ch.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-[13px] leading-[1.45] text-[#9FB3C8]">
                          {ch.text}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* Desktop controls bar */}
        <div className="mx-auto mt-3 hidden w-full max-w-[1328px] items-center gap-5 px-14 lg:flex">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => goToChapter(activeIdx - 1)}
              disabled={activeIdx === 0}
              aria-label="Previous chapter"
              className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:border-[#FFCC0D] hover:bg-[#FFCC0D] hover:text-[#142438] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <LuArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => goToChapter(activeIdx + 1)}
              disabled={activeIdx === TOTAL_CHAPTERS - 1}
              aria-label="Next chapter"
              className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:border-[#FFCC0D] hover:bg-[#FFCC0D] hover:text-[#142438] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <LuArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <span className="shrink-0 text-[13px] font-bold text-white/85 tabular-nums">
            {String(activeIdx + 1).padStart(2, "0")} /{" "}
            {String(TOTAL_CHAPTERS).padStart(2, "0")}
          </span>

          {/* Progress bar */}
          <div className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-white/15">
            <span
              ref={desktopProgressRef}
              className="block h-full w-full origin-left bg-[#FFCC0D] will-change-transform"
              style={{ transform: `scaleX(${1 / TOTAL_CHAPTERS})` }}
            />
          </div>

          {/* Year chips */}
          <div className="flex shrink-0 items-center gap-1.5">
            {storyChapters.map((ch, idx) => {
              const isCurrent = idx === activeIdx;
              return (
                <button
                  key={`chip-${ch.label}`}
                  type="button"
                  onClick={() => goToChapter(idx)}
                  aria-current={isCurrent ? "step" : undefined}
                  className={cn(
                    "h-8 cursor-pointer rounded-full px-3.5 text-[12px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFCC0D]",
                    isCurrent
                      ? "bg-white text-[#142438]"
                      : "border border-white/15 text-[#C9D4E0] hover:border-white/40 hover:text-white",
                  )}
                >
                  {ch.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* MOBILE / TABLET: vertical 3-lane track + compact chapter rows */}
        <div
          ref={mobileWrapRef}
          className="relative mx-auto mt-8 grid max-w-[680px] grid-cols-[54px_1fr] gap-3.5 px-4 lg:hidden"
        >
          {/* Left vertical red PU track (3 lanes) */}
          <div
            aria-hidden="true"
            className="about-track-surface relative overflow-hidden rounded-[14px]"
          >
            <span className="pointer-events-none absolute inset-y-0 left-1/3 w-[1px] bg-white/35" />
            <span className="pointer-events-none absolute inset-y-0 left-2/3 w-[1px] bg-white/35" />

            {/* Painted white line growing downwards on lane 1 */}
            <span
              ref={mobilePaintRef}
              className="pointer-events-none absolute inset-y-0 left-[17%] w-[4px] origin-top rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.85)] will-change-transform"
              style={{ transform: "scaleY(0.16)" }}
            />

            {/* Rotated line-marking machine following downward */}
            <div
              ref={mobileMachineRef}
              className="pointer-events-none absolute top-2 left-[17%] -translate-x-1/2 will-change-transform"
            >
              <LineMarker className="h-[34px] w-[38px] rotate-90" />
            </div>
          </div>

          {/* Right compact chapter list */}
          <ol
            aria-label="GoPlay Infra story milestones"
            className="flex flex-col gap-3.5"
          >
            {storyChapters.map((ch, idx) => {
              const isCurrent = idx === activeIdx;
              return (
                <li
                  key={`m-${ch.label}`}
                  ref={(el) => {
                    mobileRowRefs.current[idx] = el;
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    aria-current={isCurrent ? "step" : undefined}
                    className={cn(
                      "flex min-h-[120px] w-full cursor-pointer items-start gap-3 rounded-[18px] border bg-[#13233A] p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFCC0D]",
                      isCurrent
                        ? "border-[#FFCC0D]/55 opacity-100"
                        : "border-white/10 opacity-75",
                    )}
                  >
                    <div className="relative h-[68px] w-[68px] shrink-0 overflow-hidden rounded-[12px] bg-[#0B1626]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={ch.photo}
                        alt={ch.photoAlt}
                        loading="lazy"
                        className="h-full w-full object-cover object-center"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block text-[11px] font-bold tracking-[0.1em] text-[#FFCC0D] uppercase">
                        {ch.label}
                      </span>
                      <h3 className="mt-0.5 text-[16.5px] leading-snug font-extrabold text-white">
                        {ch.title}
                      </h3>
                      <p className="mt-1 text-[13px] leading-[1.45] text-[#9FB3C8]">
                        {ch.text}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
