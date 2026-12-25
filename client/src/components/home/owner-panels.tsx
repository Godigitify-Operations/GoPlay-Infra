"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  LuArrowRight,
  LuAward,
  LuBuilding2,
  LuCheck,
  LuGraduationCap,
  LuHouse,
  LuLandmark,
  LuPlus,
} from "react-icons/lu";

import {
  ownerSectionMeta,
  ownerSegments,
  type OwnerIconKey,
} from "@/content/home";
import { Flip, gsap, MOTION } from "@/lib/gsap";
import { add, defaultReveal } from "@/lib/motion/reveal-presets";
import { useReveal } from "@/lib/motion/use-reveal";
import { cn } from "@/lib/utils";

function OwnerIcon({
  icon,
  className,
}: {
  icon: OwnerIconKey;
  className?: string;
}) {
  switch (icon) {
    case "school":
      return <LuGraduationCap className={className} strokeWidth={2} aria-hidden="true" />;
    case "medal":
      return <LuAward className={className} strokeWidth={2} aria-hidden="true" />;
    case "building":
      return <LuBuilding2 className={className} strokeWidth={2} aria-hidden="true" />;
    case "city":
      return <LuLandmark className={className} strokeWidth={2} aria-hidden="true" />;
    case "home":
      return <LuHouse className={className} strokeWidth={2} aria-hidden="true" />;
  }
}

export function OwnerPanels() {
  const sectionRef = useRef<HTMLElement>(null);
  const panelsWrapRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<Array<HTMLDivElement | null>>([]);
  const pillRef = useRef<HTMLSpanElement>(null);
  const hoverTimerRef = useRef<number | null>(null);

  const [active, setActive] = useState(0);

  const activeSeg = ownerSegments[active] ?? ownerSegments[0];

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current !== null) {
        window.clearTimeout(hoverTimerRef.current);
      }
    };
  }, []);

  // Section entrance reveal (first view only)
  useReveal(sectionRef, {
    build: (tl, q, ctx) => {
      defaultReveal(tl, q, ctx);
      add(
        tl,
        q('[data-op="bar"]'),
        { scaleY: 0, opacity: 0, transformOrigin: "50% 100%" },
        {
          scaleY: 1,
          opacity: 1,
          duration: 0.45,
          stagger: 0.05,
          ease: "back.out(2)",
        },
        0.05,
      );
      add(
        tl,
        q("[data-seg-pill]"),
        { scale: 0.65, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.55, ease: "back.out(2)" },
        0.35,
      );
      add(
        tl,
        q("[data-panel]"),
        { y: 42, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.72, stagger: 0.07, ease: "power3.out" },
        0.3,
      );
      add(
        tl,
        q('[data-panel="0"] [data-in]'),
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.055, ease: "power3.out" },
        0.55,
      );
    },
  });

  const selectPanel = (nextIdx: number) => {
    if (nextIdx === active) return;
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }

    const wrap = panelsWrapRef.current;
    const reduced = window.matchMedia(MOTION.reducedQuery).matches;

    if (!wrap || reduced) {
      setActive(nextIdx);
      return;
    }

    const panels = wrap.querySelectorAll<HTMLElement>("[data-panel]");
    const state = Flip.getState(panels);
    setActive(nextIdx);

    window.requestAnimationFrame(() => {
      Flip.from(state, {
        duration: 0.68,
        ease: "power3.inOut",
        absolute: false,
      });

      const targetPanel = panelRefs.current[nextIdx];
      if (targetPanel) {
        const items = targetPanel.querySelectorAll("[data-in]");
        if (items.length) {
          gsap.fromTo(
            items,
            { y: 18, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.48,
              stagger: 0.055,
              delay: 0.18,
              ease: "power3.out",
            },
          );
        }

        const bgImg = targetPanel.querySelector<HTMLImageElement>("[data-bg-img]");
        if (bgImg) {
          gsap.fromTo(
            bgImg,
            { scale: 1.14 },
            { scale: 1.02, duration: 6.5, ease: "power1.out" },
          );
        }

        // On mobile/tablet stacked layout, scroll newly opened panel gently into view
        if (!window.matchMedia(MOTION.desktopQuery).matches) {
          const top = targetPanel.getBoundingClientRect().top;
          if (top < 80) {
            window.scrollTo({
              top: window.scrollY + top - 88,
              behavior: "smooth",
            });
          }
        }
      }

      if (pillRef.current) {
        gsap.fromTo(
          pillRef.current,
          { scale: 0.65, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.48, ease: "back.out(2)" },
        );
      }
    });
  };

  const handleHoverEnter = (idx: number) => {
    if (idx === active) return;
    if (!window.matchMedia(MOTION.desktopQuery).matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia(MOTION.reducedQuery).matches) return;

    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
    }
    hoverTimerRef.current = window.setTimeout(() => {
      selectPanel(idx);
    }, 350);
  };

  const handleHoverLeave = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    idx: number,
  ) => {
    const total = ownerSegments.length;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      selectPanel((idx + 1) % total);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      selectPanel((idx - 1 + total) % total);
    }
  };

  return (
    <section
      ref={sectionRef}
      data-section="10"
      data-name="Who we build for"
      data-theme="light"
      data-minute="52"
      data-reveal-section
      id="who-we-build-for"
      aria-labelledby="owner-panels-heading"
      className="overflow-x-clip border-b border-[#DDE6EB] bg-white"
    >
      <div className="mx-auto max-w-[1328px] px-5 py-14 md:px-10 md:py-16 lg:px-14 lg:py-20">
        {/* Header row */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div
              data-reveal="eyebrow"
              className="flex items-center gap-3 text-[12px] font-semibold tracking-[0.14em] text-[#4A5B73] uppercase"
            >
              <span className="flex items-center gap-1" aria-hidden="true">
                {ownerSegments.map((seg) => (
                  <span
                    key={seg.slug}
                    data-op="bar"
                    className="h-[18px] w-[6px] rounded-full"
                    style={{ backgroundColor: seg.color }}
                  />
                ))}
              </span>
              <span>{ownerSectionMeta.eyebrow}</span>
            </div>

            <h2
              id="owner-panels-heading"
              aria-label={`Built for ${activeSeg.name}.`}
              data-reveal="text"
              className="mt-3 text-[36px] leading-[1.08] font-bold tracking-[-0.04em] text-[#142438] sm:text-[46px] lg:text-[54px]"
            >
              <span aria-hidden="true">Built for </span>
              <span
                ref={pillRef}
                data-seg-pill
                aria-hidden="true"
                className="inline-block rounded-[14px] px-3.5 py-0.5 align-baseline will-change-transform md:rounded-[16px] md:px-4"
                style={{
                  backgroundColor: activeSeg.color,
                  color: activeSeg.lightText ? "#FFFFFF" : "#142438",
                }}
              >
                {activeSeg.word}.
              </span>
            </h2>
          </div>

          <p
            data-reveal="text"
            className="max-w-[420px] text-[16px] leading-[1.55] text-[#4A5B73] md:text-[17.5px]"
          >
            {ownerSectionMeta.sub}
          </p>
        </div>

        {/* Expanding photo panels */}
        <div
          ref={panelsWrapRef}
          className="mt-8 flex flex-col gap-3 lg:mt-8 lg:h-[540px] lg:flex-row lg:gap-3.5"
        >
          {ownerSegments.map((seg, idx) => {
            const isOpen = idx === active;
            const panelId = `owner-panel-${seg.slug}`;
            const labelId = `owner-label-${seg.slug}`;
            const isBlueOwner = seg.slug === "schools";
            const ctaBg = isBlueOwner ? "#FFFFFF" : seg.color;
            const ctaColor = isBlueOwner
              ? "#142438"
              : seg.lightText
                ? "#FFFFFF"
                : "#142438";
            const iconColor = seg.lightText ? "#FFFFFF" : "#142438";

            return (
              <div
                key={seg.slug}
                ref={(el) => {
                  panelRefs.current[idx] = el;
                }}
                data-panel={idx}
                id={panelId}
                role={isOpen ? "region" : undefined}
                aria-labelledby={isOpen ? labelId : undefined}
                onPointerEnter={() => handleHoverEnter(idx)}
                onPointerLeave={handleHoverLeave}
                style={{
                  flex: isOpen ? "6 1 0%" : "1 1 0%",
                }}
                className={cn(
                  "group relative overflow-hidden rounded-[22px] bg-[#142438] md:rounded-[26px] lg:min-w-[88px]",
                  isOpen
                    ? "min-h-[440px] lg:min-h-0"
                    : "h-[72px] lg:h-auto",
                )}
              >
                {/* Background photo */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  data-bg-img
                  src={seg.photo}
                  alt={isOpen ? `${seg.name} sports ground` : ""}
                  loading="lazy"
                  sizes="(min-width: 1024px) 60vw, 100vw"
                  className={cn(
                    "absolute inset-0 h-full w-full object-cover transition-[filter,transform] duration-700 ease-out motion-reduce:!transition-none",
                    isOpen
                      ? "scale-[1.02] brightness-100 grayscale-0"
                      : "brightness-[0.52] grayscale-[65%] group-hover:scale-[1.05] group-hover:brightness-[0.65]",
                  )}
                />

                {/* Gradient scrim */}
                <div
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-0",
                    isOpen
                      ? "bg-gradient-to-r from-[#0A1524]/88 via-[#0A1524]/60 to-[#0A1524]/18"
                      : "bg-gradient-to-t from-[#0A1524]/82 via-[#0A1524]/35 to-[#0A1524]/45",
                  )}
                />

                {isOpen ? (
                  /* Open panel content */
                  <div className="relative z-10 flex h-full max-w-[540px] flex-col justify-between p-6 md:p-8 lg:p-9">
                    <div>
                      <div
                        data-in
                        className="flex items-center gap-3"
                      >
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px]"
                          style={{ backgroundColor: seg.color, color: iconColor }}
                        >
                          <OwnerIcon icon={seg.icon} className="h-5 w-5" />
                        </span>
                        <span className="text-[13px] font-semibold tracking-[0.06em] text-white/85 tabular-nums">
                          {seg.number} / 0{ownerSegments.length}
                        </span>
                      </div>

                      <h3
                        id={labelId}
                        data-in
                        className="mt-4 text-[28px] leading-[1.08] font-bold tracking-[-0.025em] text-white md:text-[36px]"
                      >
                        {seg.name}
                      </h3>

                      <p
                        data-in
                        className="mt-2.5 max-w-[440px] text-[15.5px] leading-[1.52] text-[#DCE5EE] md:text-[17px]"
                      >
                        {seg.line}
                      </p>

                      {/* Needs list */}
                      <div data-in className="mt-5">
                        <p className="text-[10.5px] font-semibold tracking-[0.12em] text-white/70 uppercase">
                          What you need
                        </p>
                        <ul className="mt-2.5 flex flex-col gap-2">
                          {seg.needs.map((need) => (
                            <li
                              key={need}
                              className="flex items-center gap-2.5 text-[14px] font-medium text-white md:text-[15px]"
                            >
                              <span
                                aria-hidden="true"
                                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                                style={{
                                  backgroundColor: seg.color,
                                  color: iconColor,
                                }}
                              >
                                <LuCheck className="h-3 w-3" strokeWidth={3} />
                              </span>
                              <span>{need}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Popular builds chips */}
                      <div data-in className="mt-5">
                        <p className="text-[10.5px] font-semibold tracking-[0.12em] text-white/70 uppercase">
                          Popular builds
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {seg.builds.map((build) => (
                            <span
                              key={build}
                              className="rounded-full border border-white/25 bg-white/12 px-3.5 py-1.5 text-[12.5px] font-medium text-white backdrop-blur-sm"
                            >
                              {build}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div
                      data-in
                      className="mt-6 flex flex-wrap items-center gap-4"
                    >
                      <Link
                        href={`/industries#${seg.industryAnchor}`}
                        className="inline-flex h-11.5 items-center gap-2 rounded-[12px] px-5 text-[14px] font-semibold transition-opacity hover:opacity-92 focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#FFCC0D]"
                        style={{ backgroundColor: ctaBg, color: ctaColor }}
                      >
                        <span>{seg.cta}</span>
                        <LuArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>

                      <Link
                        href={`/projects?segment=${seg.segmentParam}`}
                        className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-white transition-colors hover:text-[#FFCC0D] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#FFCC0D]"
                      >
                        <span>See projects</span>
                        <LuArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                ) : (
                  /* Folded panel button */
                  <button
                    type="button"
                    aria-expanded={false}
                    aria-controls={panelId}
                    aria-label={`Show ${seg.name}`}
                    onClick={() => selectPanel(idx)}
                    onKeyDown={(e) => handleKeyDown(e, idx)}
                    className="relative z-10 flex h-full w-full cursor-pointer items-center justify-between px-4 text-left focus-visible:outline-[3px] focus-visible:-outline-offset-[3px] focus-visible:outline-[#FFCC0D] lg:flex-col lg:items-center lg:px-0 lg:py-5"
                  >
                    {/* Desktop top number */}
                    <span
                      aria-hidden="true"
                      className="hidden text-[12.5px] font-semibold text-white/80 tabular-nums lg:block"
                    >
                      {seg.number}
                    </span>

                    {/* Mobile icon + name */}
                    <span className="flex items-center gap-3 lg:hidden">
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]"
                        style={{ backgroundColor: seg.color, color: iconColor }}
                      >
                        <OwnerIcon icon={seg.icon} className="h-4.5 w-4.5" />
                      </span>
                      <span className="text-[16px] font-bold text-white">
                        {seg.name}
                      </span>
                    </span>

                    {/* Mobile plus icon */}
                    <LuPlus
                      aria-hidden="true"
                      className="h-5 w-5 text-white/85 lg:hidden"
                    />

                    {/* Desktop vertical label */}
                    <span
                      aria-hidden="true"
                      className="mt-auto mb-5 hidden text-[17px] font-bold tracking-[-0.01em] whitespace-nowrap text-white lg:block"
                      style={{
                        writingMode: "vertical-rl",
                        transform: "rotate(180deg)",
                      }}
                    >
                      {seg.name}
                    </span>

                    {/* Desktop bottom icon circle */}
                    <span
                      aria-hidden="true"
                      className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full lg:flex"
                      style={{ backgroundColor: seg.color, color: iconColor }}
                    >
                      <OwnerIcon icon={seg.icon} className="h-4.5 w-4.5" />
                    </span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
