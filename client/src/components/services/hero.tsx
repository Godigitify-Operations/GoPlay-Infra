"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LuArrowRight } from "react-icons/lu";

import { getMotionMode } from "@/components/motion/motion-capabilities";
import {
  heroVerbs,
  serviceGroupConfigs,
  servicesHeroCopy,
  type ServiceGroupKey,
} from "@/content/services";
import { gsap } from "@/lib/gsap";
import { cn } from "@/lib/utils";

const VERB_INTERVAL_MS = 2500;
const DECK_INTERVAL_MS = 4000;

export function ServicesHero() {
  const heroRef = useRef<HTMLElement>(null);
  const verbRef = useRef<HTMLSpanElement>(null);
  const [verbIdx, setVerbIdx] = useState(1); // Start on "supply" matching the board
  const [deckIdx, setDeckIdx] = useState(1); // Start on "Play equipment" matching the board
  const [deckPaused, setDeckPaused] = useState(false);

  // Subtle entrance on page load (respects reduced motion)
  useEffect(() => {
    const scope = heroRef.current;
    if (!scope || getMotionMode() === "reduced") return;

    const ctx = gsap.context(() => {
      gsap.from("[data-sh-rise]", {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.07,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    }, scope);

    return () => ctx.revert();
  }, []);

  // Rolling verb slot: design -> supply -> install -> care for (2.5s each)
  useEffect(() => {
    if (getMotionMode() === "reduced") return;

    const id = window.setInterval(() => {
      setVerbIdx((prev) => (prev + 1) % heroVerbs.length);
    }, VERB_INTERVAL_MS);

    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const el = verbRef.current;
    if (!el || getMotionMode() === "reduced") return;

    gsap.fromTo(
      el,
      { yPercent: 55, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.42, ease: "power3.out" },
    );
  }, [verbIdx]);

  // Auto-advancing photo deck (4s each, pauses on hover/focus)
  useEffect(() => {
    if (deckPaused || getMotionMode() === "reduced") return;

    const id = window.setInterval(() => {
      setDeckIdx((prev) => (prev + 1) % serviceGroupConfigs.length);
    }, DECK_INTERVAL_MS);

    return () => window.clearInterval(id);
  }, [deckPaused]);

  function handleChipClick(key: ServiceGroupKey, idx: number) {
    setDeckIdx(idx);
    const target = document.getElementById(`group-${key}`);
    if (!target) return;
    const reduced = getMotionMode() === "reduced";
    const top = target.getBoundingClientRect().top + window.scrollY - 88;
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  }

  const activeVerb = heroVerbs[verbIdx];
  const activeGroup = serviceGroupConfigs[deckIdx];

  return (
    <section
      ref={heroRef}
      aria-labelledby="services-hero-heading"
      className="overflow-x-clip bg-[#F5F6F3] pt-8 pb-6 md:pt-12 md:pb-8"
    >
      <div className="mx-auto max-w-[1328px] px-5 md:px-10 lg:px-14">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_430px] lg:gap-12 xl:grid-cols-[1fr_470px]">
          {/* Left copy column */}
          <div>
            <p
              data-sh-rise
              className="text-[11.5px] font-bold tracking-[0.14em] text-[#4A5B73] uppercase md:text-[12px]"
            >
              {servicesHeroCopy.eyebrow}
            </p>

            <h1
              id="services-hero-heading"
              data-sh-rise
              className="mt-3 text-[38px] leading-[1.03] font-extrabold tracking-[-0.04em] text-[#142438] sm:text-[48px] lg:text-[56px]"
            >
              <span className="inline-flex flex-wrap items-baseline gap-x-2.5">
                <span>{servicesHeroCopy.titleStart}</span>
                <span className="relative inline-block overflow-hidden align-bottom pb-0.5">
                  <span
                    ref={verbRef}
                    className="inline-block will-change-transform"
                    style={{ color: activeVerb.color }}
                  >
                    {activeVerb.word}
                  </span>
                </span>
              </span>
              <br />
              <span>{servicesHeroCopy.titleEnd}</span>
            </h1>

            <p
              data-sh-rise
              className="mt-4 max-w-[440px] text-[15px] leading-[1.55] text-[#4A5B73] sm:text-[16.5px]"
            >
              {servicesHeroCopy.sub}
            </p>

            <div data-sh-rise className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href={servicesHeroCopy.primaryHref}
                className="inline-flex h-[44px] items-center gap-2 rounded-full bg-[#FFCC0D] px-6 text-[14.5px] font-bold text-[#142438] shadow-[0_8px_22px_rgba(255,204,13,0.34)] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]"
              >
                <span>{servicesHeroCopy.primaryLabel}</span>
                <LuArrowRight aria-hidden className="size-4" />
              </Link>
              <Link
                href={servicesHeroCopy.secondaryHref}
                className="inline-flex h-[44px] items-center justify-center rounded-full border border-[#DDE2DC] bg-white px-6 text-[14.5px] font-semibold text-[#142438] transition-colors hover:border-[#142438]/30 hover:bg-[#FAFBF9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]"
              >
                {servicesHeroCopy.secondaryLabel}
              </Link>
            </div>
          </div>

          {/* Right auto-crossfading photo deck */}
          <div
            data-sh-rise
            className="relative mx-auto w-full max-w-[470px]"
            onMouseEnter={() => setDeckPaused(true)}
            onMouseLeave={() => setDeckPaused(false)}
            onFocus={() => setDeckPaused(true)}
            onBlur={() => setDeckPaused(false)}
          >
            {/* Swaying back cards */}
            <div
              aria-hidden="true"
              className="srv-deck-back-1 pointer-events-none absolute inset-0 rounded-[24px] bg-[#DCE6FF]"
            />
            <div
              aria-hidden="true"
              className="srv-deck-back-2 pointer-events-none absolute inset-0 rounded-[24px] bg-[#FFF0B3]"
            />

            {/* Main front card */}
            <div className="relative h-[280px] overflow-hidden rounded-[24px] bg-[#142438] shadow-[0_22px_50px_-20px_rgba(11,22,38,0.28)] sm:h-[340px] lg:h-[376px]">
              {serviceGroupConfigs.map((group, idx) => {
                const isActive = idx === deckIdx;
                return (
                  <div
                    key={group.key}
                    aria-hidden={!isActive}
                    className={cn(
                      "absolute inset-0 transition-opacity duration-700 ease-out",
                      isActive ? "opacity-100" : "opacity-0",
                    )}
                  >
                    <Image
                      src={group.photo}
                      alt={isActive ? group.photoAlt : ""}
                      fill
                      priority={idx === 1}
                      sizes="(min-width: 1024px) 470px, 100vw"
                      className="object-cover"
                    />
                  </div>
                );
              })}

              {/* Subtle top/bottom legibility gradient */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/35"
              />

              {/* Story-style progress bar along top edge */}
              <div
                aria-hidden="true"
                className="absolute inset-x-4 top-3.5 z-10 flex gap-1.5"
              >
                {serviceGroupConfigs.map((group, idx) => (
                  <span
                    key={group.key}
                    className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/35"
                  >
                    <span
                      key={idx === deckIdx ? `${deckIdx}-${deckPaused}` : group.key}
                      className={cn(
                        "block h-full w-full origin-left rounded-full bg-white",
                        idx < deckIdx
                          ? "scale-x-100"
                          : idx === deckIdx
                            ? deckPaused
                              ? "scale-x-100"
                              : "srv-deck-progress"
                            : "scale-x-0",
                      )}
                    />
                  </span>
                ))}
              </div>

              {/* Matching caption chip bottom-left */}
              <div className="absolute bottom-4 left-4 z-10 inline-flex items-center gap-2 rounded-full bg-white/95 px-3.5 py-1.5 text-[13px] font-bold text-[#142438] shadow-md backdrop-blur-xs">
                <span
                  aria-hidden="true"
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: activeGroup.dot }}
                />
                <span>{activeGroup.name}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 5 quick-jump group chips */}
        <div
          data-sh-rise
          className="mt-7 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] sm:mt-9 sm:flex-wrap sm:overflow-visible [&::-webkit-scrollbar]:hidden"
        >
          {serviceGroupConfigs.map((group, idx) => (
            <button
              key={group.key}
              type="button"
              onClick={() => handleChipClick(group.key, idx)}
              onMouseEnter={() => setDeckIdx(idx)}
              className={cn(
                "inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border bg-white px-4 py-2 text-[13.5px] font-semibold text-[#142438] shadow-[0_2px_8px_rgba(11,22,38,0.03)] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[#142438]/30 hover:shadow-[0_6px_16px_rgba(11,22,38,0.07)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]",
                deckIdx === idx ? "border-[#142438]/25" : "border-[#E3E7E2]",
              )}
            >
              <span
                aria-hidden="true"
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: group.dot }}
              />
              <span>{group.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
