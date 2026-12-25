"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LuArrowRight, LuMapPin } from "react-icons/lu";

import {
  BeforeAfter,
  runBeforeAfterNudge,
  type BeforeAfterHandle,
} from "@/components/shared/before-after";
import {
  clientLogos,
  featuredProject,
  homeProjectsFallback,
  projectFilters,
  projectsSectionMeta,
  type HomeProjectCard,
  type ProjectSegment,
} from "@/content/home";
import { Flip, gsap, MOTION } from "@/lib/gsap";
import { add, defaultReveal } from "@/lib/motion/reveal-presets";
import { useReveal } from "@/lib/motion/use-reveal";
import { cn } from "@/lib/utils";

const BRAND_DOTS = ["#0033B8", "#1B9800", "#00A9E0", "#FFCC0D", "#E6222E"] as const;

type ProjectsWallProps = {
  initialProjects?: readonly HomeProjectCard[];
};

export function ProjectsWall({
  initialProjects = homeProjectsFallback,
}: ProjectsWallProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<BeforeAfterHandle>(null);
  const nudgeTlRef = useRef<gsap.core.Timeline | null>(null);
  const userTouchedRef = useRef(false);

  const [filter, setFilter] = useState<ProjectSegment>("all");
  const [marqueePaused, setMarqueePaused] = useState(false);

  const filtered =
    filter === "all"
      ? initialProjects
      : initialProjects.filter((p) => p.segment === filter);
  const visibleCards = filtered.slice(0, 3);

  const hasEnoughLogos = clientLogos.length >= 8;

  // Pause client marquee when off-screen
  useEffect(() => {
    if (!hasEnoughLogos) return;
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => setMarqueePaused(!entries[0].isIntersecting),
      { threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasEnoughLogos]);

  // Clean up nudge tween on unmount
  useEffect(() => {
    return () => {
      nudgeTlRef.current?.kill();
    };
  }, []);

  // Section entrance (first view only)
  useReveal(sectionRef, {
    build: (tl, q, ctx) => {
      defaultReveal(tl, q, ctx);
      add(
        tl,
        q('[data-pw="scribble"] path'),
        { drawSVG: "0%", opacity: 1 },
        { drawSVG: "100%", duration: 0.85, ease: "power2.out" },
        0.55,
      );
      add(
        tl,
        q('[data-pw="chip"]'),
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.05, ease: "power2.out" },
        0.35,
      );
      add(
        tl,
        q('[data-pw="stage"]'),
        { clipPath: "inset(0% 0% 100% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.05,
          ease: "power4.inOut",
        },
        0.25,
      );
      add(
        tl,
        q('[data-pw="info"]'),
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" },
        0.85,
      );
      add(
        tl,
        q('[data-pw="card"]'),
        { opacity: 0, y: 26 },
        { opacity: 1, y: 0, duration: 0.65, stagger: 0.08, ease: "power3.out" },
        0.45,
      );
    },
    afterReveal: () => {
      if (userTouchedRef.current) return;
      nudgeTlRef.current = runBeforeAfterNudge(sliderRef.current, 46);
    },
  });

  const handleFilterChange = (next: ProjectSegment) => {
    if (next === filter) return;
    const grid = gridRef.current;
    const reduced = window.matchMedia(MOTION.reducedQuery).matches;

    if (!grid || reduced) {
      setFilter(next);
      return;
    }

    const cards = grid.querySelectorAll<HTMLElement>("[data-flip-card]");
    const state = Flip.getState(cards);
    setFilter(next);

    window.requestAnimationFrame(() => {
      Flip.from(state, {
        duration: 0.45,
        ease: "power3.inOut",
        scale: true,
        onEnter: (els) =>
          gsap.fromTo(
            els,
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.4, stagger: 0.05, ease: "power3.out" },
          ),
        onLeave: (els) =>
          gsap.to(els, { opacity: 0, scale: 0.95, duration: 0.25 }),
      });
    });
  };

  const stopNudge = () => {
    userTouchedRef.current = true;
    nudgeTlRef.current?.kill();
    nudgeTlRef.current = null;
  };

  const activeFilterLabel =
    projectFilters.find((f) => f.id === filter)?.label.toLowerCase() ?? "all";
  const liveMessage =
    filter === "all"
      ? `Showing ${visibleCards.length} featured projects`
      : `Showing ${visibleCards.length} ${activeFilterLabel} project${visibleCards.length === 1 ? "" : "s"}`;

  return (
    <section
      ref={sectionRef}
      data-section="09"
      data-name="Projects"
      data-theme="light"
      data-minute="48"
      data-reveal-section
      data-marquee-paused={marqueePaused ? "true" : "false"}
      id="projects"
      aria-labelledby="projects-wall-heading"
      className="overflow-x-clip border-b border-[#DDE6EB] bg-[#F5F7FA]"
    >
      <div className="mx-auto max-w-[1328px] px-5 py-8 md:px-10 md:py-10 lg:px-14 lg:py-11">
        {/* Header row */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div
              data-reveal="eyebrow"
              className="flex items-center gap-2.5 text-[12px] font-semibold tracking-[0.14em] text-[#4A5B73] uppercase"
            >
              <span className="inline-flex size-[24px] items-center justify-center rounded-full border border-[#0033B8] text-[10.5px] font-bold text-[#0033B8]">
                {projectsSectionMeta.number}
              </span>
              <span>{projectsSectionMeta.eyebrow}</span>
            </div>

            <h2
              id="projects-wall-heading"
              aria-label={projectsSectionMeta.headingAria}
              data-reveal="text"
              className="mt-2.5 text-[36px] leading-[1.0] font-bold tracking-[-0.045em] text-[#142438] sm:text-[44px] lg:text-[50px]"
            >
              <span aria-hidden="true" className="block">
                {projectsSectionMeta.line1}
              </span>
              <span aria-hidden="true" className="relative mt-0.5 inline-block">
                <span className="goplay-outline-text">
                  {projectsSectionMeta.line2}
                </span>
                {/* Hand-drawn Sun Yellow scribble underlining "places." */}
                <svg
                  data-pw="scribble"
                  viewBox="0 0 220 18"
                  className="pointer-events-none absolute right-0 -bottom-1.5 h-3 w-[54%] overflow-visible"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    pathLength={1}
                    d="M4 11 C 52 3, 148 4, 216 9"
                    stroke="#FFCC0D"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h2>
          </div>

          <div className="max-w-[490px]">
            <p
              data-reveal="text"
              className="text-[14.5px] leading-[1.5] text-[#4A5B73] md:text-[15.5px]"
            >
              {projectsSectionMeta.sub}
            </p>

            {/* Filter chips */}
            <div
              role="group"
              aria-label="Filter projects"
              className="mt-3 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible sm:pb-0 [&::-webkit-scrollbar]:hidden"
            >
              {projectFilters.map((item) => {
                const active = item.id === filter;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-pw="chip"
                    aria-pressed={active}
                    onClick={() => handleFilterChange(item.id)}
                    className={cn(
                      "inline-flex h-[36px] shrink-0 cursor-pointer items-center rounded-full px-3.5 text-[13px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]",
                      active
                        ? "bg-[#0033B8] text-white"
                        : "border border-[#DDE6EB] bg-white text-[#142438] hover:border-[#0033B8]/50",
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Featured before / after slider */}
        <div className="mt-5 md:mt-6">
          <div
            data-pw="stage"
            className="relative h-[240px] overflow-hidden rounded-[22px] bg-[#142438] shadow-[0_12px_34px_rgba(20,36,56,0.08)] sm:h-[300px] md:rounded-[26px] lg:h-[325px]"
          >
            <BeforeAfter
              ref={sliderRef}
              before={featuredProject.before}
              after={featuredProject.after}
              altBefore={featuredProject.altBefore}
              altAfter={featuredProject.altAfter}
              start={46}
              onUserInteract={stopNudge}
              ariaLabel="Compare ground before and after GoPlay construction"
            />

            {/* Desktop glass info card */}
            <div
              data-pw="info"
              className="pointer-events-auto absolute bottom-4 left-4 z-30 hidden w-[350px] rounded-[18px] border border-white/60 bg-white/92 p-4 shadow-[0_14px_32px_rgba(20,36,56,0.16)] backdrop-blur-md lg:block"
            >
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="rounded-full bg-[#E8F5E3] px-2.5 py-0.5 font-semibold text-[#1B9800]">
                  {featuredProject.badge}
                </span>
                {featuredProject.isRepresentative ? (
                  <span className="font-medium text-[#4A5B73]">
                    {featuredProject.sampleNote}
                  </span>
                ) : null}
              </div>

              <h3 className="mt-2 text-[19px] leading-[1.2] font-bold text-[#142438]">
                {featuredProject.title}
              </h3>

              <p className="mt-0.5 inline-flex items-center gap-1 text-[12.5px] font-medium text-[#4A5B73]">
                <LuMapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{featuredProject.city}</span>
              </p>

              <div className="mt-2.5 grid grid-cols-3 gap-2 border-t border-[#DDE6EB] pt-2.5">
                {featuredProject.facts.map((fact) => (
                  <div key={fact.label}>
                    <p className="text-[10px] font-semibold tracking-[0.08em] text-[#4A5B73] uppercase">
                      {fact.label}
                    </p>
                    <p className="mt-0.5 text-[12.5px] font-bold text-[#142438]">
                      {fact.value}
                    </p>
                  </div>
                ))}
              </div>

              {featuredProject.href ? (
                <Link
                  href={featuredProject.href}
                  className="mt-2.5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#0033B8] hover:text-[#002892]"
                >
                  <span>Read the case study</span>
                  <LuArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              ) : null}
            </div>
          </div>

          {/* Mobile info block under the photo */}
          <div className="mt-3 lg:hidden">
            <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
              <span className="rounded-full bg-[#E8F5E3] px-2.5 py-0.5 font-semibold text-[#1B9800]">
                Featured
              </span>
              {featuredProject.isRepresentative ? (
                <span className="font-medium text-[#4A5B73]">
                  {featuredProject.sampleNote}
                </span>
              ) : null}
            </div>
            <h3 className="mt-1 text-[18px] font-bold text-[#142438]">
              {featuredProject.title}
            </h3>
            <p className="mt-0.5 text-[13px] text-[#4A5B73]">
              {featuredProject.city} · {featuredProject.facts[0].value} ·{" "}
              {featuredProject.facts[1].value}
            </p>
          </div>
        </div>

        {/* Project cards grid (3 filtered + persistent Ink summary card) */}
        <div
          ref={gridRef}
          className="mt-4 flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-1 [scrollbar-width:none] lg:mt-4 lg:grid lg:grid-cols-4 lg:gap-4 lg:overflow-visible lg:pb-0 [&::-webkit-scrollbar]:hidden"
        >
          {visibleCards.map((project) => (
            <Link
              key={project.slug}
              href={`/projects/${project.slug}`}
              data-pw="card"
              data-flip-card={project.slug}
              className="group flex w-[250px] shrink-0 snap-start flex-col overflow-hidden rounded-[18px] border border-[#E3E9EF] bg-white transition-transform duration-300 ease-out hover:-translate-y-1 lg:w-auto"
            >
              <div className="relative h-[140px] overflow-hidden bg-[#E6EDF5]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={project.cover}
                  alt={project.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.07]"
                />
                <span className="absolute top-2.5 left-2.5 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-[#142438] shadow-sm">
                  {project.segmentLabel}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-3.5">
                <h3 className="text-[15.5px] leading-[1.25] font-bold text-[#142438]">
                  {project.title}
                </h3>
                <p className="mt-0.5 inline-flex items-center gap-1 text-[12.5px] font-medium text-[#4A5B73]">
                  <LuMapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{project.city}</span>
                </p>

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#EEF2F6] pt-2.5 text-[12.5px]">
                  <span className="text-[#4A5B73]">{project.surface}</span>
                  <span className="font-bold text-[#142438]">{project.size}</span>
                </div>
              </div>
            </Link>
          ))}

          {/* Persistent Ink summary card */}
          <Link
            href={projectsSectionMeta.summaryHref}
            data-pw="card"
            data-flip-card="summary-ink-card"
            className="group flex w-[250px] shrink-0 snap-start flex-col justify-between rounded-[18px] bg-[#142438] p-5 text-white transition-transform duration-300 ease-out hover:-translate-y-1 lg:w-auto"
          >
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {BRAND_DOTS.map((hex) => (
                <span
                  key={hex}
                  className="size-2 rounded-full"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>

            <div className="mt-6 lg:mt-0">
              <p className="text-[38px] leading-none font-bold tracking-[-0.03em] text-[#FFCC0D] tabular-nums lg:text-[42px]">
                {projectsSectionMeta.summaryCount}
              </p>
              <p className="mt-1.5 text-[13.5px] leading-[1.4] text-[#C9D6E3]">
                {projectsSectionMeta.summaryLabel}
              </p>
              <span className="mt-3.5 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-white">
                <span>{projectsSectionMeta.summaryCta}</span>
                <LuArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </div>
          </Link>
        </div>

        <p className="sr-only" aria-live="polite">
          {liveMessage}
        </p>
      </div>

      {/* Clients logo wall — strictly hidden until at least 8 real logos exist */}
      {hasEnoughLogos ? (
        <div className="pb-14 md:pb-16 lg:pb-20">
          <div className="mx-auto mb-5 flex max-w-[1328px] flex-col gap-2 px-5 sm:flex-row sm:items-center sm:justify-between md:px-10 lg:px-14">
            <h3 className="text-[19px] font-bold text-[#142438] md:text-[20px]">
              {projectsSectionMeta.clientsTitle}
            </h3>
            <Link
              href={projectsSectionMeta.clientsHref}
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#0033B8] hover:text-[#002892]"
            >
              <span>{projectsSectionMeta.clientsCta}</span>
              <LuArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div
            className="overflow-hidden"
            style={{
              WebkitMaskImage:
                "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
              maskImage:
                "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
            }}
          >
            {/* Row 1 */}
            <div className="goplay-clients-left flex w-max gap-3.5 pb-3.5">
              {[...clientLogos, ...clientLogos].map((client, idx) => (
                <div
                  key={`r1-${client.id}-${idx}`}
                  aria-hidden={idx >= clientLogos.length}
                  className="flex h-16 w-[164px] shrink-0 items-center justify-center rounded-[16px] border border-[#E3E9EF] bg-white px-5"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={client.logo}
                    alt={idx < clientLogos.length ? client.name : ""}
                    loading="lazy"
                    className="max-h-9 w-auto object-contain grayscale opacity-75 transition duration-200 hover:grayscale-0 hover:opacity-100"
                  />
                </div>
              ))}
            </div>

            {/* Row 2 (opposite direction) */}
            <div className="goplay-clients-right hidden w-max gap-3.5 sm:flex">
              {[...clientLogos, ...clientLogos].map((client, idx) => (
                <div
                  key={`r2-${client.id}-${idx}`}
                  aria-hidden={idx >= clientLogos.length}
                  className="flex h-16 w-[164px] shrink-0 items-center justify-center rounded-[16px] border border-[#E3E9EF] bg-white px-5"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={client.logo}
                    alt={idx < clientLogos.length ? client.name : ""}
                    loading="lazy"
                    className="max-h-9 w-auto object-contain grayscale opacity-75 transition duration-200 hover:grayscale-0 hover:opacity-100"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
