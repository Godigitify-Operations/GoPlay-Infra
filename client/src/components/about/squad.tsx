"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FaLinkedinIn } from "react-icons/fa6";
import { LuArrowRight } from "react-icons/lu";

import {
  crews,
  leaders,
  squadMeta,
  teamStats,
  type SquadLeader,
} from "@/content/about";
import { useReveal } from "@/lib/motion/use-reveal";
import { cn } from "@/lib/utils";

import { KitPlaceholder } from "./kit-placeholder";

const SQUAD_BG_STYLE: React.CSSProperties = {
  backgroundColor: "#0B1626",
  backgroundImage: [
    "radial-gradient(ellipse 65% 42% at 50% 0%, rgba(0, 51, 184, 0.28) 0%, transparent 72%)",
    "radial-gradient(ellipse 46% 36% at 92% 96%, rgba(0, 169, 224, 0.2) 0%, transparent 70%)",
    "repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.018) 0px, rgba(255, 255, 255, 0.018) 120px, transparent 120px, transparent 240px)",
  ].join(", "),
};

const CARD_HEIGHT_DESKTOP = [
  "lg:h-[255px]",
  "lg:h-[310px]",
  "lg:h-[365px]",
  "lg:h-[420px]",
] as const;

const CARD_GRADIENT_STYLE: React.CSSProperties = {
  background: "linear-gradient(180deg, #123072 0%, #0C2150 48%, #081430 100%)",
};

const CONE_STYLE: React.CSSProperties = {
  background:
    "radial-gradient(ellipse 70% 80% at 50% 0%, rgba(210, 228, 255, 0.28) 0%, rgba(160, 200, 255, 0.08) 48%, transparent 74%)",
  clipPath: "polygon(32% 0%, 68% 0%, 100% 100%, 0% 100%)",
};

export function Squad() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);

  const isDev = process.env.NODE_ENV !== "production";
  const hasActive = activeIdx !== null;

  const visibleStats = teamStats.filter(
    (s) => s.value !== null || isDev,
  );

  // Pause idle kit bob when section is off-screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => setPaused(!entries[0].isIntersecting),
      { threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Entrance reveal (once per page view, start "top 80%")
  useReveal(sectionRef, {
    start: "top 80%",
    build: (tl, q) => {
      const pill = q('[data-sq="pill"]');
      const heading = q('[data-sq="heading"]');
      const wipe = q('[data-sq="wipe"]');
      const sub = q('[data-sq="sub"]');
      const stats = q('[data-sq="stat"]');
      const cards = q('[data-sq="card"]');
      const cones = q('[data-sq="cone"]');
      const crewHead = q('[data-sq="crew-head"]');
      const crewTiles = q('[data-sq="crew-tile"]');
      const footer = q('[data-sq="footer"]');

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
          { opacity: 1, y: 0, duration: 0.65, ease: "power3.out" },
          0.12,
        );
      }
      if (wipe.length) {
        tl.fromTo(
          wipe,
          { scaleX: 0, transformOrigin: "0% 50%" },
          { scaleX: 1, duration: 0.7, ease: "power3.out" },
          0.5,
        );
      }
      if (sub.length) {
        tl.fromTo(
          sub,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" },
          0.25,
        );
      }
      if (stats.length) {
        tl.fromTo(
          stats,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power3.out" },
          0.3,
        );
        // Count up only real numeric stats
        stats.forEach((statEl) => {
          const numEl = statEl.querySelector<HTMLElement>("[data-sq-count]");
          if (!numEl) return;
          const target = Number(numEl.dataset.sqCount);
          if (!Number.isFinite(target) || target <= 1) return;
          const obj = { v: 0 };
          tl.to(
            obj,
            {
              v: target,
              duration: 1.0,
              ease: "power2.out",
              snap: { v: 1 },
              onUpdate: () => {
                numEl.textContent = String(Math.round(obj.v));
              },
            },
            0.35,
          );
        });
      }
      if (cards.length) {
        tl.fromTo(
          cards,
          { y: 72, scale: 0.96, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.75,
            stagger: 0.16,
            ease: "power3.out",
          },
          0.45,
        );
      }
      if (cones.length) {
        tl.fromTo(
          cones,
          { opacity: 0 },
          { opacity: 1, duration: 0.45, stagger: 0.16, ease: "power2.out" },
          0.78,
        );
      }
      if (crewHead.length) {
        tl.fromTo(
          crewHead,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" },
          1.15,
        );
      }
      if (crewTiles.length) {
        tl.fromTo(
          crewTiles,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.09,
            ease: "power3.out",
          },
          1.25,
        );
      }
      if (footer.length) {
        tl.fromTo(
          footer,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" },
          1.6,
        );
      }
    },
  });

  const handleCardKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number,
  ) => {
    if (e.key === "Escape") {
      setActiveIdx(null);
      return;
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setActiveIdx((idx + 1) % leaders.length);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActiveIdx((idx - 1 + leaders.length) % leaders.length);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="the-squad"
      data-section="06"
      data-name="The squad"
      data-theme="dark"
      data-thread="06"
      data-reveal-section
      data-squad-paused={paused ? "true" : "false"}
      aria-labelledby="about-squad-heading"
      style={SQUAD_BG_STYLE}
      className="relative overflow-hidden bg-[#0B1626] py-10 text-white lg:py-12"
    >
      <div className="relative z-10 mx-auto max-w-[1328px] px-5 md:px-10 lg:px-14">
        {/* Desktop stage: header top-left, stats top-right, staircase bottom-aligned */}
        <div
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") setActiveIdx(null);
          }}
          className="relative"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            {/* Header top-left */}
            <div className="max-w-[560px]">
              <p
                data-sq="pill"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[12px] font-bold tracking-[0.06em] text-white"
              >
                <span className="inline-flex h-5 items-center rounded-full bg-[#FFCC0D] px-2 text-[10.5px] font-extrabold text-[#142438]">
                  {squadMeta.number}
                </span>
                <span>{squadMeta.eyebrow}</span>
              </p>

              <h2
                id="about-squad-heading"
                data-sq="heading"
                className="mt-3 text-[32px] leading-[1.06] font-extrabold tracking-[-0.035em] text-white sm:text-[38px] lg:text-[44px]"
              >
                <span className="block">
                  {squadMeta.line1Prefix}
                  <span className="relative inline-block px-2.5 pb-1 text-[#142438]">
                    <span
                      data-sq="wipe"
                      aria-hidden="true"
                      className="absolute inset-0 -z-0 rounded-[12px] bg-[#FFCC0D]"
                    />
                    <span className="relative z-10">
                      {squadMeta.line1Highlight}
                    </span>
                  </span>
                </span>
                <span className="mt-1 block">{squadMeta.line2}</span>
              </h2>

              <p
                data-sq="sub"
                className="mt-3 max-w-[460px] text-[15px] leading-[1.55] text-[#A9B8D0] lg:text-[16px]"
              >
                {squadMeta.sub}
              </p>
            </div>

            {/* Stats top-right (null values show XX in dev only, hidden in prod) */}
            {visibleStats.length > 0 ? (
              <div className="flex flex-wrap items-start gap-7 lg:gap-10 lg:pt-2">
                {visibleStats.map((stat) => {
                  const display = stat.value ?? "XX";
                  const numeric = stat.value ? Number(stat.value) : NaN;
                  return (
                    <div key={stat.label} data-sq="stat">
                      <p
                        className={cn(
                          "text-[30px] leading-none font-extrabold tabular-nums lg:text-[34px]",
                          stat.highlight ? "text-[#FFCC0D]" : "text-white",
                        )}
                      >
                        <span
                          data-sq-count={
                            Number.isFinite(numeric) ? numeric : undefined
                          }
                        >
                          {display}
                        </span>
                      </p>
                      <p className="mt-1.5 text-[12.5px] text-[#8FA2BD] lg:text-[13px]">
                        {stat.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : null}
          </div>

          {/* Leader Staircase (bottom-aligned on desktop, offset 2x2 on mobile) */}
          <div
            data-thread-anchor="06"
            className="mt-7 grid grid-cols-2 items-end gap-3.5 sm:gap-5 lg:-mt-20 lg:grid-cols-4 lg:gap-5"
          >
            {leaders.map((leader: SquadLeader, idx) => {
              const isActive = activeIdx === idx;
              const isDimmed = hasActive && !isActive;
              const shirtNum = String(leader.number).padStart(2, "0");

              return (
                <div
                  key={`${leader.kit}-${leader.number}`}
                  data-sq="card"
                  className={cn(
                    "relative will-change-transform",
                    // Offset staircase on mobile (left col pushed down 32px)
                    idx % 2 === 0 ? "mt-8 lg:mt-0" : "mt-0",
                  )}
                >
                  <button
                    type="button"
                    aria-expanded={isActive}
                    aria-label={`${leader.name}, ${leader.role}`}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse") setActiveIdx(idx);
                    }}
                    onFocus={() => setActiveIdx(idx)}
                    onBlur={(e) => {
                      if (!e.currentTarget.parentElement?.contains(e.relatedTarget as Node | null)) {
                        setActiveIdx(null);
                      }
                    }}
                    onClick={() =>
                      setActiveIdx((prev) => (prev === idx ? null : idx))
                    }
                    onKeyDown={(e) => handleCardKeyDown(e, idx)}
                    style={CARD_GRADIENT_STYLE}
                    className={cn(
                      "group relative flex w-full cursor-pointer flex-col justify-between overflow-hidden rounded-[22px] p-3.5 text-left transition-[transform,filter,box-shadow,border-color] duration-350 ease-out focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#FFCC0D] sm:p-4 lg:rounded-[24px] lg:p-5",
                      idx % 2 === 0 ? "h-[250px]" : "h-[275px]",
                      CARD_HEIGHT_DESKTOP[idx] ?? "lg:h-[420px]",
                      isActive
                        ? "-translate-y-3 border-2 border-[#FFCC0D] shadow-[0_24px_60px_-14px_rgba(0,51,184,0.65)]"
                        : "border border-white/10 shadow-[0_20px_42px_-20px_rgba(0,0,0,0.6)]",
                      isDimmed && "brightness-[0.62]",
                    )}
                  >
                    {/* Floodlight cone from top */}
                    <span
                      data-sq="cone"
                      aria-hidden="true"
                      style={CONE_STYLE}
                      className="pointer-events-none absolute inset-x-0 top-0 h-[72%]"
                    />

                    {/* Subtle active sheen sweep */}
                    {isActive ? (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.08] to-transparent"
                      />
                    ) : null}

                    {/* Top row: #NN + optional "Photo to be added" tag */}
                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <span className="text-[12px] font-extrabold text-[#FFCC0D] tabular-nums lg:text-[13px]">
                        #{shirtNum}
                      </span>

                      {!leader.photo ? (
                        <span className="rounded-full bg-white/12 px-2 py-0.5 text-[9.5px] font-semibold text-white/80 backdrop-blur-sm sm:px-2.5 sm:text-[10.5px]">
                          <span className="sm:hidden">Photo to add</span>
                          <span className="hidden sm:inline">
                            Photo to be added
                          </span>
                        </span>
                      ) : null}
                    </div>

                    {/* Centre visual: real portrait OR GoPlay kit SVG */}
                    <div className="relative z-10 my-auto flex items-center justify-center py-2">
                      {leader.photo ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={leader.photo}
                          alt={`Portrait of ${leader.name}, ${leader.role}`}
                          loading="lazy"
                          className="h-full max-h-[280px] w-full rounded-[14px] object-cover object-top saturate-[0.95] contrast-[1.03]"
                        />
                      ) : (
                        <div
                          className="about-kit-bob flex items-center justify-center"
                          style={{ animationDelay: `${idx * -0.8}s` }}
                        >
                          <KitPlaceholder
                            word={leader.kit}
                            number={leader.number}
                            className="h-[120px] w-[120px] sm:h-[136px] sm:w-[136px] lg:h-[148px] lg:w-[148px]"
                          />
                        </div>
                      )}
                    </div>

                    {/* Bottom name & role */}
                    <div className="relative z-10">
                      <p className="text-[16px] leading-tight font-extrabold text-white sm:text-[18px] lg:text-[20px]">
                        {leader.name}
                      </p>
                      <p className="mt-1 text-[11.5px] text-[#9FB3C8] sm:text-[12.5px] lg:text-[13.5px]">
                        {leader.role}
                      </p>
                    </div>

                    {/* Slide-up GoPlay Blue Bio Panel (DOM-accessible, visually hidden until active) */}
                    <div
                      className={cn(
                        "absolute inset-x-0 bottom-0 z-20 m-1.5 rounded-[16px] bg-[#0033B8] p-3 text-white shadow-2xl transition-transform duration-400 ease-out motion-reduce:!transition-none sm:p-4 lg:m-2 lg:rounded-[18px]",
                        isActive
                          ? "translate-y-0 opacity-100"
                          : "pointer-events-none translate-y-[112%] opacity-0",
                      )}
                    >
                      <p className="text-[9.5px] font-bold tracking-[0.1em] text-[#FFCC0D] uppercase lg:text-[10.5px]">
                        #{shirtNum} &middot; {leader.role}
                      </p>
                      <p className="mt-1 text-[15px] leading-tight font-extrabold text-white lg:text-[18px]">
                        {leader.name}
                      </p>
                      <p className="mt-1.5 text-[11.5px] leading-[1.45] text-[#DCE6FF] lg:text-[13px]">
                        {leader.bio}
                      </p>
                      <p className="mt-2.5 flex items-center gap-1.5 text-[11px] font-bold text-[#FFCC0D] lg:text-[12px]">
                        <FaLinkedinIn className="h-3 w-3" aria-hidden="true" />
                        <span className="sm:hidden">Bio &rarr;</span>
                        <span className="hidden sm:inline">
                          {leader.linkedin ? "LinkedIn · View profile →" : "Bio →"}
                        </span>
                      </p>
                    </div>
                  </button>

                  {/* Real LinkedIn external link as sibling of <button> for valid HTML */}
                  {isActive && leader.linkedin ? (
                    <a
                      href={leader.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${leader.name} on LinkedIn`}
                      className="absolute right-4 bottom-4 z-30 inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-[11.5px] font-bold text-[#0033B8] shadow-md hover:bg-[#FFCC0D] hover:text-[#142438]"
                    >
                      <FaLinkedinIn className="h-3 w-3" aria-hidden="true" />
                      <span>LinkedIn</span>
                    </a>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        {/* Crew header */}
        <div
          data-sq="crew-head"
          className="mt-14 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between lg:mt-16"
        >
          <div>
            <p className="text-[11.5px] font-bold tracking-[0.14em] text-[#FFCC0D] uppercase">
              {squadMeta.crewEyebrow}
            </p>
            <h3 className="mt-1.5 text-[24px] leading-tight font-extrabold tracking-[-0.025em] text-white lg:text-[28px]">
              {squadMeta.crewTitle}
            </h3>
          </div>
          <p className="text-[13px] text-[#8FA2BD]">{squadMeta.crewCaption}</p>
        </div>

        {/* Crew tiles (4 cols desktop, 2x2 mobile) */}
        <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
          {crews.map((crew) => {
            const showCount = crew.count !== null || isDev;
            const countText = crew.count !== null ? String(crew.count) : "XX";

            return (
              <div
                key={crew.name}
                data-sq="crew-tile"
                className="group overflow-hidden rounded-[20px] border border-white/10 bg-[#13233A] lg:rounded-[22px]"
              >
                <div className="relative h-[112px] w-full overflow-hidden lg:h-[132px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={crew.photo}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.07] motion-reduce:!transition-none"
                  />
                  {/* Fade photo cleanly into tile body */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#13233A] via-[#13233A]/55 to-transparent"
                  />

                  {showCount ? (
                    <p className="absolute bottom-2.5 left-3.5 flex items-baseline gap-1.5 lg:left-4">
                      <span className="text-[24px] leading-none font-extrabold text-white tabular-nums lg:text-[28px]">
                        {countText}
                      </span>
                      <span className="text-[12px] font-medium text-[#C9D6E3]">
                        people
                      </span>
                    </p>
                  ) : null}
                </div>

                <div className="px-3.5 pt-2 pb-4 lg:px-4 lg:pb-5">
                  <p className="text-[15.5px] font-extrabold text-white lg:text-[17px]">
                    {crew.name}
                  </p>
                  <p className="mt-1 text-[12.5px] leading-[1.45] text-[#9FB3C8] lg:text-[13.5px]">
                    {crew.line}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer row */}
        <div
          data-sq="footer"
          className="mt-10 flex flex-col gap-5 border-t border-white/10 pt-7 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="flex items-center gap-2.5 text-[13.5px] text-[#C9D6E3]">
            <span
              aria-hidden="true"
              className="size-2.5 shrink-0 rounded-full bg-[#1B9800]"
            />
            <span>
              {squadMeta.ownCrewNote}
              {squadMeta.ownCrewUnconfirmed && isDev ? (
                <span className="ml-1.5 text-[#7F93A8]">
                  (GoPlay to confirm)
                </span>
              ) : null}
            </span>
          </p>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
            <Link
              href={squadMeta.joinHref}
              className="inline-flex w-fit items-center gap-1.5 border-b-2 border-[#FFCC0D] pb-1 text-[14.5px] font-bold text-white transition-colors hover:text-[#FFCC0D]"
            >
              <span>{squadMeta.joinLabel}</span>
              <LuArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              href={squadMeta.ctaHref}
              className="group inline-flex h-[48px] items-center justify-center gap-2 rounded-[12px] bg-[#FFCC0D] px-6 text-[14.5px] font-bold text-[#142438] transition-colors hover:bg-[#F2C000] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>{squadMeta.ctaLabel}</span>
              <LuArrowRight
                aria-hidden="true"
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
