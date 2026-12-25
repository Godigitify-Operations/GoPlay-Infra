"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  LuArrowRight,
  LuCheck,
  LuLayers,
  LuPalette,
} from "react-icons/lu";

import {
  compareSectionMeta,
  courtColours,
  feelLabels,
  surfacesCompare,
  type CompareSurfaceItem,
  type SurfaceTextureKey,
} from "@/content/home";
import { Flip, gsap, MOTION } from "@/lib/gsap";
import { add, defaultReveal } from "@/lib/motion/reveal-presets";
import { useReveal } from "@/lib/motion/use-reveal";
import { cn } from "@/lib/utils";

import { CourtPreview, type CourtPreviewType } from "./court-preview";

type ActiveView = "compare" | "colours";

const TEXTURE_STYLES: Record<SurfaceTextureKey, React.CSSProperties> = {
  turf: {
    backgroundColor: "#299818",
    backgroundImage:
      "repeating-linear-gradient(90deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 18px, rgba(0,0,0,0.08) 18px, rgba(0,0,0,0.08) 36px), radial-gradient(circle at 20% 30%, rgba(120,230,90,0.28) 0%, transparent 55%)",
  },
  acrylic: {
    backgroundColor: "#1442B8",
    backgroundImage:
      "radial-gradient(rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(135deg, #2557D6 0%, #0A2E91 100%)",
    backgroundSize: "8px 8px, 100% 100%",
  },
  epdm: {
    backgroundColor: "#C4422F",
    backgroundImage:
      "radial-gradient(rgba(255,236,210,0.38) 1.2px, transparent 1.2px), radial-gradient(rgba(30,20,18,0.28) 1.2px, transparent 1.2px), linear-gradient(145deg, #D2503C 0%, #9E3021 100%)",
    backgroundSize: "10px 10px, 13px 13px, 100% 100%",
    backgroundPosition: "0 0, 5px 6px, 0 0",
  },
  wood: {
    backgroundColor: "#C89860",
    backgroundImage:
      "repeating-linear-gradient(0deg, rgba(95,60,25,0.14) 0px, rgba(95,60,25,0.14) 1px, transparent 1px, transparent 18px), linear-gradient(135deg, #D7AB74 0%, #B37E44 100%)",
  },
  vinyl: {
    backgroundColor: "#5E8C6A",
    backgroundImage:
      "linear-gradient(135deg, rgba(255,255,255,0.18) 0%, transparent 45%), linear-gradient(180deg, #6EA07B 0%, #487354 100%)",
  },
  tiles: {
    backgroundColor: "#E8742A",
    backgroundImage:
      "linear-gradient(to right, rgba(20,36,56,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,36,56,0.2) 1px, transparent 1px), linear-gradient(145deg, #F0853D 0%, #C75B19 100%)",
    backgroundSize: "18px 18px, 18px 18px, 100% 100%",
  },
};

const COMPARE_ROWS: readonly {
  key: "best" | "where" | "feel" | "upkeep" | "weather" | "price";
  label: string;
}[] = [
  { key: "best", label: "Best for" },
  { key: "where", label: "Where" },
  { key: "feel", label: "Feel underfoot" },
  { key: "upkeep", label: "Upkeep" },
  { key: "weather", label: "Weather" },
  { key: "price", label: "Price band" },
];

const COURT_OPTIONS: readonly { id: CourtPreviewType; label: string }[] = [
  { id: "basketball", label: "Basketball" },
  { id: "tennis", label: "Tennis" },
  { id: "pickleball", label: "Pickleball" },
];

function FeelBars({ surface }: { surface: CompareSurfaceItem }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex items-center gap-1" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <span
            key={n}
            data-feel-bar
            className="h-1.5 w-5 origin-left rounded-full"
            style={{
              backgroundColor: n <= surface.feel ? surface.accent : "#E3E9EF",
            }}
          />
        ))}
      </div>
      <span className="text-[13.5px] font-medium text-[#4A5B73]">
        {feelLabels[surface.feel]}
      </span>
    </div>
  );
}

function PriceBand({ level }: { level: 1 | 2 | 3 }) {
  const srText =
    level === 1
      ? "Lower relative price band"
      : level === 2
        ? "Medium relative price band"
        : "Higher relative price band";
  return (
    <span className="inline-flex items-center font-bold tracking-[0.04em]" aria-label={srText}>
      {[1, 2, 3].map((n) => (
        <span
          key={n}
          aria-hidden="true"
          className={n <= level ? "text-[#142438]" : "text-[#CBD5E1]"}
        >
          ₹
        </span>
      ))}
    </span>
  );
}

export function CompareSurfaces() {
  const sectionRef = useRef<HTMLElement>(null);
  const switchRef = useRef<HTMLDivElement>(null);
  const tableWrapRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const [view, setView] = useState<ActiveView>("compare");
  const [selected, setSelected] = useState<SurfaceTextureKey[]>([
    "turf",
    "acrylic",
    "epdm",
  ]);

  const [court, setCourt] = useState<CourtPreviewType>("basketball");
  const [areaIdx, setAreaIdx] = useState(0);
  const [surroundIdx, setSurroundIdx] = useState(0);
  const [lineIdx, setLineIdx] = useState(0);

  const activeSurfaces = selected
    .map((id) => surfacesCompare.find((s) => s.id === id))
    .filter((s): s is CompareSurfaceItem => Boolean(s));

  const areaColour = courtColours.area[areaIdx];
  const surroundColour = courtColours.surround[surroundIdx];
  const lineColour = courtColours.lines[lineIdx];

  const quoteHref = `/quote?surface=acrylic&court=${court}&area=${encodeURIComponent(
    areaColour[0],
  )}&surround=${encodeURIComponent(surroundColour[0])}&lines=${encodeURIComponent(
    lineColour[0],
  )}`;

  // Section reveal entrance (first view only)
  useReveal(sectionRef, {
    build: (tl, q, ctx) => {
      defaultReveal(tl, q, ctx);
      add(
        tl,
        q('[data-cs="swatch-pop"]'),
        { scale: 0, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.45,
          stagger: 0.065,
          ease: "back.out(2.2)",
        },
        0.45,
      );
      add(
        tl,
        q('[data-cs="switch"]'),
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" },
        0.35,
      );
      add(
        tl,
        q('[data-cs="chip"]'),
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.045, ease: "power2.out" },
        0.4,
      );
      add(
        tl,
        q('[data-cs="col"]'),
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.65, stagger: 0.08, ease: "power3.out" },
        0.45,
      );
      add(
        tl,
        q("[data-feel-bar]"),
        { scaleX: 0 },
        { scaleX: 1, duration: 0.4, stagger: 0.025, ease: "power2.out" },
        0.65,
      );
    },
  });

  const handleToggleSurface = (id: SurfaceTextureKey) => {
    const isSelected = selected.includes(id);
    if (isSelected && selected.length === 1) return;

    const next: SurfaceTextureKey[] = isSelected
      ? selected.filter((item) => item !== id)
      : selected.length < 3
        ? [...selected, id]
        : [...selected.slice(1), id];

    const wrap = tableWrapRef.current;
    const reduced = window.matchMedia(MOTION.reducedQuery).matches;

    if (!wrap || reduced) {
      setSelected(next);
      return;
    }

    const targets = wrap.querySelectorAll<HTMLElement>("[data-flip-id]");
    const state = Flip.getState(targets);
    setSelected(next);

    window.requestAnimationFrame(() => {
      Flip.from(state, {
        duration: 0.45,
        ease: "power3.inOut",
        scale: true,
        absolute: false,
        onEnter: (els) => {
          gsap.fromTo(
            els,
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, duration: 0.38, ease: "power3.out" },
          );
          els.forEach((el) => {
            const bars = el.querySelectorAll("[data-feel-bar]");
            if (bars.length) {
              gsap.fromTo(
                bars,
                { scaleX: 0 },
                { scaleX: 1, duration: 0.38, stagger: 0.04, ease: "power2.out" },
              );
            }
          });
        },
        onLeave: (els) =>
          gsap.to(els, { opacity: 0, scale: 0.95, duration: 0.25 }),
      });
    });
  };

  const handleSwitchView = (nextView: ActiveView) => {
    if (nextView === view) return;
    const reduced = window.matchMedia(MOTION.reducedQuery).matches;
    const pill = switchRef.current?.querySelector<HTMLElement>("[data-view-pill]");
    const panel = panelRef.current;

    if (reduced || !pill || !panel) {
      setView(nextView);
      return;
    }

    const pillState = Flip.getState(pill);
    gsap.to(panel, {
      opacity: 0,
      y: 8,
      duration: 0.16,
      ease: "power2.in",
      onComplete: () => {
        setView(nextView);
        window.requestAnimationFrame(() => {
          const nextPill = switchRef.current?.querySelector<HTMLElement>(
            "[data-flip-id='view-pill']",
          );
          if (nextPill) {
            Flip.from(pillState, {
              targets: nextPill,
              duration: 0.34,
              ease: "power3.inOut",
            });
          }
          gsap.fromTo(
            panel,
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.36, ease: "power3.out" },
          );
        });
      },
    });
  };

  const handleSwatchKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
    total: number,
    setter: (next: number) => void,
  ) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      setter((index + 1) % total);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      setter((index - 1 + total) % total);
    }
  };

  return (
    <section
      ref={sectionRef}
      data-section="08"
      data-name="Compare surfaces"
      data-theme="light"
      data-minute="42"
      data-reveal-section
      id="compare-surfaces"
      aria-labelledby="compare-surfaces-heading"
      className="overflow-x-clip border-b border-[#DDE6EB] bg-white"
    >
      <div className="mx-auto max-w-[1328px] px-5 py-14 md:px-10 md:py-16 lg:px-14 lg:py-20">
        {/* Header row */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[660px]">
            <div
              data-reveal="eyebrow"
              className="flex items-center gap-2.5 text-[12px] font-semibold tracking-[0.14em] text-[#4A5B73] uppercase"
            >
              <span className="inline-flex h-5 items-center rounded-[6px] bg-[#142438] px-2 text-[11px] font-bold tracking-[0.04em] text-white">
                {compareSectionMeta.number}
              </span>
              <span>{compareSectionMeta.eyebrow}</span>
            </div>

            <h2
              id="compare-surfaces-heading"
              aria-label={compareSectionMeta.headingAria}
              data-reveal="text"
              className="mt-3 text-[32px] leading-[1.08] font-bold tracking-[-0.03em] text-[#142438] md:text-[42px] lg:text-[48px]"
            >
              <span className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                <span>Which</span>
                <span
                  aria-hidden="true"
                  className="inline-flex items-center rounded-full bg-[#F1F4F8] p-1 shadow-[inset_0_1px_2px_rgba(20,36,56,0.06)]"
                >
                  {surfacesCompare.map((s, idx) => (
                    <span
                      key={s.id}
                      data-cs="swatch-pop"
                      className={cn(
                        "h-6.5 w-6.5 rounded-full border-[2px] border-white shadow-[0_2px_6px_rgba(20,36,56,0.16)] md:h-[36px] md:w-[36px] md:border-[2.5px]",
                        idx > 0 && "-ml-1.5 md:-ml-2",
                      )}
                      style={TEXTURE_STYLES[s.texture]}
                    />
                  ))}
                </span>
                <span>surface</span>
              </span>
              <br />
              fits your ground?
            </h2>

            <p
              data-reveal="text"
              className="mt-3 text-[16px] leading-[1.55] text-[#4A5B73] md:text-[18px]"
            >
              {compareSectionMeta.sub}
            </p>
          </div>

          {/* Segmented view switch */}
          <div
            ref={switchRef}
            data-cs="switch"
            role="group"
            aria-label="Choose view"
            className="inline-flex w-fit shrink-0 items-center rounded-full bg-[#F1F4F8] p-1"
          >
            <button
              type="button"
              aria-pressed={view === "compare"}
              onClick={() => handleSwitchView("compare")}
              className={cn(
                "relative inline-flex h-11 cursor-pointer items-center gap-2 rounded-full px-5 text-[14.5px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]",
                view === "compare"
                  ? "text-[#142438]"
                  : "text-[#4A5B73] hover:text-[#142438]",
              )}
            >
              {view === "compare" ? (
                <span
                  data-view-pill
                  data-flip-id="view-pill"
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full bg-white shadow-[0_2px_8px_rgba(20,36,56,0.1)]"
                />
              ) : null}
              <LuLayers className="relative z-10 h-4 w-4" aria-hidden="true" />
              <span className="relative z-10">Compare</span>
            </button>

            <button
              type="button"
              aria-pressed={view === "colours"}
              onClick={() => handleSwitchView("colours")}
              className={cn(
                "relative inline-flex h-11 cursor-pointer items-center gap-2 rounded-full px-5 text-[14.5px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]",
                view === "colours"
                  ? "text-[#142438]"
                  : "text-[#4A5B73] hover:text-[#142438]",
              )}
            >
              {view === "colours" ? (
                <span
                  data-view-pill
                  data-flip-id="view-pill"
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full bg-white shadow-[0_2px_8px_rgba(20,36,56,0.1)]"
                />
              ) : null}
              <LuPalette className="relative z-10 h-4 w-4" aria-hidden="true" />
              <span className="relative z-10">Try colours</span>
            </button>
          </div>
        </div>

        {/* Active view content */}
        <div ref={panelRef} className="mt-8">
          {view === "compare" ? (
            <div>
              {/* Surface chips */}
              <div className="flex flex-wrap items-center gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] md:overflow-visible md:pb-0 [&::-webkit-scrollbar]:hidden">
                <div
                  role="group"
                  aria-label="Pick up to three surfaces to compare"
                  className="flex shrink-0 items-center gap-2.5 md:flex-wrap"
                >
                  {surfacesCompare.map((s) => {
                    const isSelected = selected.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        data-cs="chip"
                        aria-pressed={isSelected}
                        onClick={() => handleToggleSurface(s.id)}
                        className={cn(
                          "inline-flex h-11 cursor-pointer items-center gap-2.5 rounded-full border bg-white pr-2.5 pl-1.5 text-[14px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]",
                          isSelected
                            ? "border-[#142438] text-[#142438] ring-1 ring-[#142438]"
                            : "border-[#DDE6EB] text-[#4A5B73] hover:border-[#94A3B8] hover:text-[#142438]",
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className="h-7 w-7 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]"
                          style={TEXTURE_STYLES[s.texture]}
                        />
                        <span>{s.name}</span>
                        <span
                          aria-hidden="true"
                          className={cn(
                            "flex h-5 w-5 items-center justify-center rounded-full border transition-colors",
                            isSelected
                              ? "border-[#1B9800] bg-[#1B9800] text-white"
                              : "border-[#CBD5E1] bg-white text-transparent",
                          )}
                        >
                          <LuCheck className="h-3 w-3" strokeWidth={3} />
                        </span>
                      </button>
                    );
                  })}
                </div>

                <span className="ml-1 hidden text-[13px] font-medium text-[#4A5B73] lg:inline">
                  {selected.length} of 3 selected
                </span>
              </div>

              {/* Desktop real <table> styled as floating rounded columns */}
              <div ref={tableWrapRef} className="mt-6 hidden lg:block">
                <table className="w-full table-fixed border-separate border-spacing-x-4 border-spacing-y-0">
                  <thead>
                    <tr>
                      <th className="w-[156px] pb-0 text-left font-normal">
                        <span className="sr-only">Feature</span>
                      </th>
                      {activeSurfaces.map((s) => (
                        <th
                          key={s.id}
                          scope="col"
                          data-flip-id={`col-head-${s.id}`}
                          data-cs="col"
                          className="overflow-hidden rounded-t-[20px] border-x border-t border-[#E3E9EF] p-0 text-left align-bottom"
                        >
                          <div
                            className="relative flex h-[118px] items-end p-5"
                            style={TEXTURE_STYLES[s.texture]}
                          >
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0D1A2B]/70 to-transparent"
                            />
                            <span className="relative z-10 text-[21px] leading-tight font-bold text-white">
                              {s.name}
                            </span>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {COMPARE_ROWS.map((row, rowIdx) => {
                      const isLast = rowIdx === COMPARE_ROWS.length - 1;
                      return (
                        <tr key={row.key}>
                          <th
                            scope="row"
                            className="h-[58px] py-3.5 pr-2 text-left text-[11.5px] font-semibold tracking-[0.08em] text-[#4A5B73] uppercase align-middle"
                          >
                            {row.label}
                          </th>

                          {activeSurfaces.map((s) => (
                            <td
                              key={`${s.id}-${row.key}`}
                              data-flip-id={`col-${s.id}-${row.key}`}
                              className={cn(
                                "h-[58px] border-x border-[#E3E9EF] bg-white px-5 py-3.5 align-middle text-[14.5px] text-[#142438]",
                                isLast
                                  ? "rounded-b-[20px] border-b border-b-[#E3E9EF]"
                                  : "border-b border-b-[#EEF2F6]",
                              )}
                            >
                              {row.key === "feel" ? (
                                <FeelBars surface={s} />
                              ) : row.key === "price" ? (
                                <div className="flex items-center justify-between gap-3">
                                  <PriceBand level={s.price} />
                                  <Link
                                    href={s.href}
                                    className="inline-flex items-center gap-1 text-[13.5px] font-semibold text-[#0033B8] transition-colors hover:text-[#002892]"
                                  >
                                    <span>Details</span>
                                    <LuArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                  </Link>
                                </div>
                              ) : (
                                s[row.key]
                              )}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile / tablet horizontal swipe <dl> cards */}
              <div className="mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden">
                {activeSurfaces.map((s) => (
                  <article
                    key={s.id}
                    className="w-[292px] shrink-0 snap-start overflow-hidden rounded-[22px] border border-[#E3E9EF] bg-white"
                  >
                    <div
                      className="relative flex h-[136px] items-end p-4"
                      style={TEXTURE_STYLES[s.texture]}
                    >
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0D1A2B]/70 to-transparent"
                      />
                      <h3 className="relative z-10 text-[20px] font-bold text-white">
                        {s.name}
                      </h3>
                    </div>

                    <dl className="divide-y divide-[#EEF2F6] px-4">
                      {COMPARE_ROWS.filter((r) => r.key !== "price").map((row) => (
                        <div key={row.key} className="py-3">
                          <dt className="text-[11px] font-semibold tracking-[0.08em] text-[#4A5B73] uppercase">
                            {row.label}
                          </dt>
                          <dd className="mt-1 text-[14px] text-[#142438]">
                            {row.key === "feel" ? <FeelBars surface={s} /> : s[row.key]}
                          </dd>
                        </div>
                      ))}

                      <div className="flex items-center justify-between py-3.5">
                        <div>
                          <dt className="sr-only">Price band</dt>
                          <dd>
                            <PriceBand level={s.price} />
                          </dd>
                        </div>
                        <Link
                          href={s.href}
                          className="inline-flex items-center gap-1 text-[13.5px] font-semibold text-[#0033B8]"
                        >
                          <span>Details</span>
                          <LuArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </dl>
                  </article>
                ))}
              </div>

              {/* Footnote row */}
              <div className="mt-6 flex flex-col gap-2 text-[13.5px] text-[#4A5B73] sm:flex-row sm:items-center sm:justify-between">
                <p>{compareSectionMeta.footnote}</p>
                <Link
                  href={compareSectionMeta.siteVisitHref}
                  className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-[#0033B8] hover:text-[#002892]"
                >
                  <span>{compareSectionMeta.siteVisitLabel}</span>
                  <LuArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ) : (
            /* Try colours view */
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-start">
              {/* Preview card */}
              <div
                className="rounded-[24px] p-5 md:p-7"
                style={{
                  background: "linear-gradient(145deg, #EEF3FA 0%, #E7EEF7 100%)",
                }}
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
                  <span className="font-semibold tracking-[0.12em] text-[#4A5B73] uppercase">
                    Top view · Acrylic court
                  </span>

                  <span className="inline-flex items-center gap-2 font-semibold text-[#142438]">
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 rounded-[4px] border border-black/10"
                      style={{ backgroundColor: areaColour[1] }}
                    />
                    <span>
                      {areaColour[0]} + {surroundColour[0]}
                    </span>
                  </span>
                </div>

                <CourtPreview
                  court={court}
                  areaHex={areaColour[1]}
                  areaName={areaColour[0]}
                  surroundHex={surroundColour[1]}
                  surroundName={surroundColour[0]}
                  lineHex={lineColour[1]}
                  lineName={lineColour[0]}
                />
              </div>

              {/* Controls card */}
              <div className="rounded-[24px] border border-[#E3E9EF] bg-white p-5 md:p-7">
                {/* Court selector */}
                <div>
                  <p className="text-[11.5px] font-semibold tracking-[0.1em] text-[#4A5B73] uppercase">
                    Court
                  </p>
                  <div
                    role="group"
                    aria-label="Choose court type"
                    className="mt-2.5 flex flex-wrap gap-2"
                  >
                    {COURT_OPTIONS.map((opt) => {
                      const active = opt.id === court;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setCourt(opt.id)}
                          className={cn(
                            "h-10 cursor-pointer rounded-[10px] border px-4 text-[13.5px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]",
                            active
                              ? "border-[#142438] bg-[#142438] text-white"
                              : "border-[#DDE6EB] bg-white text-[#4A5B73] hover:border-[#94A3B8] hover:text-[#142438]",
                          )}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Playing area swatches */}
                <div className="mt-5">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-semibold tracking-[0.1em] text-[#4A5B73] uppercase">
                      Playing area
                    </span>
                    <span className="font-semibold text-[#142438]">
                      {areaColour[0]}
                    </span>
                  </div>
                  <div
                    role="radiogroup"
                    aria-label="Playing area colour"
                    className="mt-2.5 flex flex-wrap gap-2.5"
                  >
                    {courtColours.area.map(([name, hex], idx) => {
                      const active = idx === areaIdx;
                      return (
                        <button
                          key={name}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          aria-label={name}
                          onClick={() => setAreaIdx(idx)}
                          onKeyDown={(e) =>
                            handleSwatchKeyDown(e, idx, courtColours.area.length, setAreaIdx)
                          }
                          className={cn(
                            "h-10 w-10 cursor-pointer rounded-full border-[2.5px] border-white transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]",
                            active
                              ? "scale-105 ring-2 ring-[#142438]"
                              : "ring-1 ring-[#DDE6EB] hover:scale-105",
                          )}
                          style={{ backgroundColor: hex }}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Surround swatches */}
                <div className="mt-5">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-semibold tracking-[0.1em] text-[#4A5B73] uppercase">
                      Surround
                    </span>
                    <span className="font-semibold text-[#142438]">
                      {surroundColour[0]}
                    </span>
                  </div>
                  <div
                    role="radiogroup"
                    aria-label="Surround colour"
                    className="mt-2.5 flex flex-wrap gap-2.5"
                  >
                    {courtColours.surround.map(([name, hex], idx) => {
                      const active = idx === surroundIdx;
                      return (
                        <button
                          key={name}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          aria-label={name}
                          onClick={() => setSurroundIdx(idx)}
                          onKeyDown={(e) =>
                            handleSwatchKeyDown(
                              e,
                              idx,
                              courtColours.surround.length,
                              setSurroundIdx,
                            )
                          }
                          className={cn(
                            "h-10 w-10 cursor-pointer rounded-full border-[2.5px] border-white transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]",
                            active
                              ? "scale-105 ring-2 ring-[#142438]"
                              : "ring-1 ring-[#DDE6EB] hover:scale-105",
                          )}
                          style={{ backgroundColor: hex }}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Lines swatches */}
                <div className="mt-5">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-semibold tracking-[0.1em] text-[#4A5B73] uppercase">
                      Lines
                    </span>
                    <span className="font-semibold text-[#142438]">
                      {lineColour[0]}
                    </span>
                  </div>
                  <div
                    role="radiogroup"
                    aria-label="Line colour"
                    className="mt-2.5 flex flex-wrap gap-2.5"
                  >
                    {courtColours.lines.map(([name, hex], idx) => {
                      const active = idx === lineIdx;
                      return (
                        <button
                          key={name}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          aria-label={name}
                          onClick={() => setLineIdx(idx)}
                          onKeyDown={(e) =>
                            handleSwatchKeyDown(
                              e,
                              idx,
                              courtColours.lines.length,
                              setLineIdx,
                            )
                          }
                          className={cn(
                            "h-10 w-10 cursor-pointer rounded-full border-[2.5px] border-white transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]",
                            active
                              ? "scale-105 ring-2 ring-[#142438]"
                              : "ring-1 ring-[#CBD5E1] hover:scale-105",
                          )}
                          style={{ backgroundColor: hex }}
                        />
                      );
                    })}
                  </div>
                </div>

                <Link
                  href={quoteHref}
                  className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px] bg-[#0033B8] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#002892] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]"
                >
                  <span>Get a quote with these colours</span>
                  <LuArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <p className="mt-2.5 text-center text-[11.5px] text-[#4A5B73]">
                  {compareSectionMeta.coloursNote}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
