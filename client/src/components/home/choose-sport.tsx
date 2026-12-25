"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";

import { sports } from "@/content/home";
import { Flip, gsap } from "@/lib/gsap";
import { defaultReveal } from "@/lib/motion/reveal-presets";
import { useReveal } from "@/lib/motion/use-reveal";
import { cn } from "@/lib/utils";

import { SportIcon, SportStage } from "./sport-stage";

const BRAND_DOTS = ["#0033B8", "#1B9800", "#00A9E0", "#FFCC0D", "#E6222E"];

export function ChooseSport() {
  const root = useRef<HTMLElement>(null);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialIdx = Math.max(
    0,
    sports.findIndex((s) => s.slug === searchParams.get("sport")),
  );

  const [index, setIndex] = useState(initialIdx);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const activeSport = sports[index] ?? sports[0];
  const prevSport = prevIndex !== null ? sports[prevIndex] ?? null : null;

  const { contextSafe } = useGSAP({ scope: root });

  const playSwitch = contextSafe((targetIndex: number) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setPrevIndex(null);
      return;
    }

    const mobile = window.matchMedia("(max-width: 767px)").matches;
    const wipeDuration = mobile ? 0.7 : 0.9;
    const planDuration = mobile ? 1.2 : 1.6;

    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.fromTo(
      "[data-photo-new]",
      { clipPath: "inset(0% 100% 0% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: wipeDuration, ease: "power4.inOut" },
    )
      .fromTo(
        "[data-photo-new] img",
        { scale: 1.18 },
        { scale: 1.04, duration: 9, ease: "power1.out" },
        0,
      )
      .fromTo(
        "[data-plan]",
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5 },
        0.3,
      )
      .fromTo(
        "[data-plan] path, [data-plan] circle, [data-plan] rect",
        { drawSVG: "0%" },
        { drawSVG: "100%", duration: planDuration, ease: "power2.inOut", stagger: 0.04 },
        0.45,
      )
      .fromTo(
        "[data-panel-item]",
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, stagger: 0.06 },
        0.15,
      )
      .to(
        "[data-progress]",
        { scaleX: (targetIndex + 1) / sports.length, duration: 0.75, ease: "power2.out" },
        0,
      )
      .add(() => setPrevIndex(null), wipeDuration + 0.05);
  });

  useReveal(root, {
    build: (tl, q, ctx) => {
      defaultReveal(tl, q, ctx);
      tl.fromTo(
        q("[data-ball]"),
        { y: -34, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.2, ease: "bounce.out" },
        0.8,
      )
        .fromTo(
          q("[data-chip]"),
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, stagger: 0.06 },
          0.4,
        )
        .fromTo(
          q("[data-stage-card]"),
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.85, ease: "power3.out" },
          0.55,
        )
        .add(() => playSwitch(index), 0.65);
    },
  });

  function preloadAround(targetIdx: number) {
    if (typeof window === "undefined") return;
    [
      sports[targetIdx],
      sports[(targetIdx + 1) % sports.length],
      sports[(targetIdx - 1 + sports.length) % sports.length],
    ].forEach((s) => {
      if (!s) return;
      const img = new window.Image();
      img.src = s.photo;
    });
  }

  function select(nextIdx: number) {
    const normalized = (nextIdx + sports.length) % sports.length;
    if (normalized === index) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state = reduce ? null : Flip.getState("[data-chip-bg]");

    setPrevIndex(index);
    setIndex(normalized);

    // Sync ?sport= without scroll jump or extra history entries
    const params = new URLSearchParams(searchParams.toString());
    params.set("sport", sports[normalized].slug);
    router.replace(`?${params.toString()}`, { scroll: false });

    // Scroll active chip into center on mobile
    if (window.matchMedia("(max-width: 1023px)").matches) {
      chipRefs.current[normalized]?.scrollIntoView({
        inline: "center",
        block: "nearest",
        behavior: reduce ? "auto" : "smooth",
      });
    }

    requestAnimationFrame(() => {
      if (state) {
        Flip.from(state, { duration: 0.45, ease: "power3.inOut" });
      }
      playSwitch(normalized);
    });
  }

  function onChipKeyDown(e: React.KeyboardEvent, idx: number) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = (idx + 1) % sports.length;
      chipRefs.current[next]?.focus();
      select(next);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = (idx - 1 + sports.length) % sports.length;
      chipRefs.current[prev]?.focus();
      select(prev);
    }
  }

  return (
    <section
      ref={root}
      id="choose-sport"
      data-section="04"
      data-name="Choose your sport"
      data-theme="light"
      data-minute="18"
      data-reveal-section
      aria-labelledby="choose-sport-heading"
      className="overflow-x-clip py-14 md:py-16 lg:py-[72px]"
      style={{
        background:
          "linear-gradient(180deg, #E6F6FD 0%, #F4FBFE 45%, #FFFFFF 100%)",
      }}
    >
      <div className="mx-auto max-w-[1328px] px-4 sm:px-6 lg:px-14">
        {/* Centred Header */}
        <div className="mx-auto max-w-[780px] text-center">
          <p
            data-reveal="eyebrow"
            className="inline-flex items-center gap-2.5 text-[12.5px] font-semibold tracking-[0.14em] text-[#3A5B74] uppercase"
          >
            <span aria-hidden="true" className="inline-flex items-center gap-1">
              {BRAND_DOTS.map((color) => (
                <span
                  key={color}
                  className="size-[7px] rounded-full"
                  style={{ backgroundColor: color }}
                />
              ))}
            </span>
            <span>04 · Choose your sport</span>
          </p>

          <h2
            id="choose-sport-heading"
            data-reveal="heading"
            className="mt-3 flex items-center justify-center gap-2.5 text-[34px] leading-[1.08] font-bold tracking-[-0.03em] text-[#142438] sm:text-[42px] lg:text-[48px]"
          >
            <span>What will you play?</span>
            <span
              data-ball
              aria-hidden="true"
              className="inline-block size-[0.34em] shrink-0 rounded-full bg-[#FFCC0D] shadow-xs"
            />
          </h2>

          <p
            data-reveal="text"
            className="mx-auto mt-3 max-w-[60ch] text-[15.5px] leading-[1.55] text-[#3A5B74] sm:text-[17px]"
          >
            Pick a sport to see the surfaces we build, common sizes and a plan
            of the court.
          </p>
        </div>

        {/* Sport Chips Row */}
        <div
          role="group"
          aria-label="Choose a sport"
          className="-mx-4 mt-6 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-4 pb-1.5 [scrollbar-width:none] sm:mx-0 sm:mt-7 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0"
        >
          {sports.map((sport, idx) => {
            const isSelected = idx === index;
            return (
              <button
                key={sport.slug}
                ref={(el) => {
                  chipRefs.current[idx] = el;
                }}
                data-chip
                type="button"
                aria-pressed={isSelected}
                aria-controls="sport-stage-panel"
                tabIndex={isSelected ? 0 : -1}
                onClick={() => select(idx)}
                onKeyDown={(e) => onChipKeyDown(e, idx)}
                onPointerEnter={() => preloadAround(idx)}
                onFocus={() => preloadAround(idx)}
                className={cn(
                  "relative inline-flex h-[42px] shrink-0 cursor-pointer snap-center items-center gap-2.5 rounded-full border pr-4.5 pl-1.5 text-[13.5px] font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8] sm:h-[46px] sm:text-[14.5px]",
                  isSelected
                    ? "border-[#142438] text-white shadow-[0_10px_22px_rgba(20,36,56,0.18)]"
                    : "border-[#DDE6EB] bg-white text-[#142438] hover:-translate-y-0.5 hover:shadow-md",
                )}
              >
                {/* Shared Ink gliding Flip background */}
                {isSelected && (
                  <span
                    data-chip-bg
                    aria-hidden="true"
                    className="absolute inset-0 -z-0 rounded-full bg-[#142438]"
                  />
                )}

                <span
                  className={cn(
                    "relative z-10 grid size-[30px] place-items-center rounded-full transition-colors duration-300 sm:size-[32px]",
                    isSelected
                      ? "bg-[#FFCC0D] text-[#142438]"
                      : "bg-[#EEF3FF] text-[#0033B8]",
                  )}
                >
                  <SportIcon icon={sport.icon} className="size-4" />
                </span>
                <span className="relative z-10 whitespace-nowrap">
                  {sport.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Accessible live announcement */}
        <p className="sr-only" aria-live="polite">
          {activeSport.name} selected. {activeSport.surfaces.length} surfaces,{" "}
          {activeSport.sizes.length} sizes.
        </p>

        {/* Interactive Stage */}
        <div className="mt-7 sm:mt-8">
          <SportStage
            sport={activeSport}
            prevSport={prevSport}
            index={index}
            total={sports.length}
            onPrev={() => select(index - 1)}
            onNext={() => select(index + 1)}
          />
        </div>
      </div>
    </section>
  );
}
