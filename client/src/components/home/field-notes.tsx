"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { LuArrowRight, LuCheck, LuClipboardList, LuLoader } from "react-icons/lu";

import {
  fieldNoteCategories,
  fieldNotesData,
  fieldNotesMeta,
  type FieldNoteGuide,
  type GuideCategory,
} from "@/content/home";
import { Flip, gsap, MOTION } from "@/lib/gsap";
import { add, defaultReveal } from "@/lib/motion/reveal-presets";
import { useReveal } from "@/lib/motion/use-reveal";
import { cn } from "@/lib/utils";

const CATEGORY_COLOUR: Record<GuideCategory, string> = {
  surfaces: "#1B9800",
  planning: "#0033B8",
  care: "#00A9E0",
  safety: "#E6222E",
};

const notebookBgStyle = {
  backgroundColor: "#FFFEFA",
  backgroundImage:
    "repeating-linear-gradient(to bottom, transparent 0px, transparent 39px, rgba(0,51,184,0.07) 39px, rgba(0,51,184,0.07) 40px)",
} as const;

type FieldNotesProps = {
  guides?: readonly FieldNoteGuide[];
  checklistPdfUrl?: string | null;
};

export function FieldNotes({
  guides = fieldNotesData,
  checklistPdfUrl = fieldNotesMeta.checklistPdfUrl,
}: FieldNotesProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const [filter, setFilter] = useState<"all" | GuideCategory>("all");
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const published = guides.filter((g) => g.published);
  const featured = published.find((g) => g.featured) ?? published[0];
  const rest = published.filter((g) => g.slug !== featured?.slug);
  const filteredList = (
    filter === "all" ? rest : rest.filter((g) => g.category === filter)
  ).slice(0, 4);

  const showBanner =
    Boolean(checklistPdfUrl) || process.env.NODE_ENV !== "production";

  // Entrance reveal (first view only)
  useReveal(sectionRef, {
    build: (tl, q, ctx) => {
      defaultReveal(tl, q, ctx);
      add(
        tl,
        q('[data-fn="circle"] path'),
        { drawSVG: "0%", opacity: 1 },
        { drawSVG: "100%", duration: 1.0, ease: "power2.out" },
        0.55,
      );
      add(
        tl,
        q('[data-fn="chip"]'),
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.05, ease: "power2.out" },
        0.35,
      );
      add(
        tl,
        q('[data-fn="featured"]'),
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
        0.35,
      );
      add(
        tl,
        q('[data-fn="row"]'),
        { opacity: 0, x: 28 },
        { opacity: 1, x: 0, duration: 0.55, stagger: 0.07, ease: "power3.out" },
        0.42,
      );
      add(
        tl,
        q('[data-fn="banner"]'),
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.65, ease: "power3.out" },
        0.65,
      );
    },
  });

  const handleFilterChange = (next: "all" | GuideCategory) => {
    if (next === filter) return;
    const list = listRef.current;
    const reduced = window.matchMedia(MOTION.reducedQuery).matches;

    if (!list || reduced) {
      setFilter(next);
      return;
    }

    const rows = list.querySelectorAll<HTMLElement>("[data-flip-row]");
    const state = Flip.getState(rows);
    setFilter(next);

    window.requestAnimationFrame(() => {
      Flip.from(state, {
        duration: 0.42,
        ease: "power3.inOut",
        onEnter: (els) =>
          gsap.fromTo(
            els,
            { opacity: 0, x: 22 },
            { opacity: 1, x: 0, duration: 0.38, stagger: 0.05, ease: "power3.out" },
          ),
        onLeave: (els) => gsap.to(els, { opacity: 0, duration: 0.2 }),
      });
    });
  };

  const handleChecklistSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (honeypot.trim()) return;

    const trimmed = email.trim();
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    if (!isValid) {
      setErrorMsg("Please enter a valid email address.");
      setStatus("error");
      return;
    }

    setErrorMsg(null);
    setStatus("loading");

    try {
      const res = await fetch("/api/leads/checklist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          source: "home-field-notes",
          website: honeypot,
        }),
      });

      if (!res.ok) {
        throw new Error("Unable to send checklist right now.");
      }

      setStatus("success");
      setEmail("");
    } catch {
      setStatus("error");
      setErrorMsg(
        "Checklist email delivery is not connected yet. Please try again later.",
      );
    }
  };

  if (!featured) return null;

  const activeCategoryLabel =
    fieldNoteCategories.find((c) => c.id === filter)?.label.toLowerCase() ?? "all";
  const liveMessage =
    filter === "all"
      ? `Showing ${filteredList.length} guides`
      : `Showing ${filteredList.length} ${activeCategoryLabel} guide${filteredList.length === 1 ? "" : "s"}`;

  return (
    <section
      ref={sectionRef}
      data-section="14"
      data-name="Field notes"
      data-theme="light"
      data-minute="74"
      data-reveal-section
      id="guides"
      aria-labelledby="field-notes-heading"
      className="relative overflow-x-clip border-b border-[#DDE6EB]"
      style={notebookBgStyle}
    >
      {/* Thin red notebook margin line (desktop only) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-7 hidden w-[1px] bg-[#E6222E]/35 lg:block"
      />

      <div className="relative z-10 mx-auto max-w-[1328px] px-5 py-9 md:px-10 md:py-10 lg:py-12 lg:pr-14 lg:pl-16">
        {/* Header row */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div
              data-reveal="eyebrow"
              className="flex items-center gap-2.5 text-[12px] font-semibold tracking-[0.14em] text-[#4A5B73] uppercase"
            >
              <span className="font-bold text-[#E6222E]">
                {fieldNotesMeta.number}
              </span>
              <span>{fieldNotesMeta.eyebrow}</span>
            </div>

            <h2
              id="field-notes-heading"
              data-reveal="text"
              className="mt-2.5 text-[36px] leading-[1.04] font-bold tracking-[-0.04em] text-[#142438] sm:text-[44px] lg:text-[50px]"
            >
              Know{" "}
              <span className="relative inline-block">
                <span className="relative z-10">before</span>
                {/* Hand-drawn Sun Yellow pen circle */}
                <svg
                  data-fn="circle"
                  viewBox="0 0 180 76"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2.5 -right-3 -bottom-2 -left-3 h-[calc(100%+18px)] w-[calc(100%+24px)] overflow-visible"
                >
                  <path
                    pathLength={1}
                    d="M28 16 C64 4, 146 6, 168 28 C184 44, 160 66, 98 68 C42 70, 8 58, 12 36 C16 18, 48 8, 86 10"
                    stroke="#FFCC0D"
                    strokeWidth="5.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <br />
              you build.
            </h2>
          </div>

          <div className="max-w-[500px] lg:text-right">
            <p
              data-reveal="text"
              className="text-[15px] leading-[1.5] text-[#4A5B73] md:text-[16.5px]"
            >
              {fieldNotesMeta.sub}
            </p>

            {/* Category filter chips */}
            <div
              role="group"
              aria-label="Filter guides"
              className="mt-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible sm:pb-0 lg:justify-end [&::-webkit-scrollbar]:hidden"
            >
              {fieldNoteCategories.map((cat) => {
                const active = cat.id === filter;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    data-fn="chip"
                    aria-pressed={active}
                    onClick={() => handleFilterChange(cat.id)}
                    className={cn(
                      "inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-[13px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]",
                      active
                        ? "border-[#142438] bg-[#142438] text-white"
                        : "border-[#DDE6EB] bg-white text-[#142438] hover:border-[#0033B8]/50",
                    )}
                  >
                    {cat.id !== "all" ? (
                      <span
                        aria-hidden="true"
                        className="size-2 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                    ) : null}
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Main grid: Featured guide + List */}
        <div className="mt-7 grid grid-cols-1 gap-7 lg:grid-cols-[1fr_1.1fr] lg:items-start lg:gap-10">
          {/* Featured guide card */}
          <Link
            href={`/guides/${featured.slug}`}
            data-fn="featured"
            className="group flex flex-col overflow-hidden rounded-[24px] border border-[#E3E9EF] bg-white shadow-[0_8px_28px_rgba(20,36,56,0.05)] transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]"
          >
            <div className="relative h-[200px] overflow-hidden bg-[#E6EDF5] sm:h-[235px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={featured.cover}
                alt={featured.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
              />
              <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11.5px] font-semibold text-[#142438] shadow-sm">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full"
                  style={{ backgroundColor: CATEGORY_COLOUR[featured.category] }}
                />
                <span>{featured.categoryLabel}</span>
              </span>
              <span className="absolute top-3.5 right-3.5 rounded-full bg-[#FFCC0D] px-3 py-1 text-[11.5px] font-bold text-[#142438]">
                {fieldNotesMeta.startHereLabel}
              </span>
            </div>

            <div className="flex flex-1 flex-col p-5 md:p-6">
              <h3 className="text-[21px] leading-[1.22] font-bold text-[#142438] transition-colors group-hover:text-[#0033B8] md:text-[25px]">
                {featured.title}
              </h3>
              <p className="mt-2.5 text-[14.5px] leading-[1.55] text-[#4A5B73]">
                {featured.excerpt}
              </p>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#EEF2F6] pt-4">
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="flex size-8 items-center justify-center rounded-full bg-[#142438] text-[11px] font-bold text-white"
                  >
                    GP
                  </span>
                  <span className="text-[12.5px] font-medium text-[#4A5B73]">
                    {fieldNotesMeta.byline} · {featured.minutes} min read
                  </span>
                </div>

                <span className="inline-flex shrink-0 items-center gap-1 text-[13.5px] font-semibold text-[#0033B8]">
                  <span>Read guide</span>
                  <LuArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </div>
          </Link>

          {/* Filtered guide list */}
          {published.length >= 4 ? (
            <div>
              <div ref={listRef} className="divide-y divide-[#DDE6EB] border-t border-b border-[#DDE6EB]">
                {filteredList.map((guide, idx) => (
                  <Link
                    key={guide.slug}
                    href={`/guides/${guide.slug}`}
                    data-fn="row"
                    data-flip-row={guide.slug}
                    className="group relative flex items-center gap-4 py-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]"
                  >
                    <span className="w-7 shrink-0 text-[14px] font-bold text-[#94A3B8] tabular-nums">
                      {String(idx + 2).padStart(2, "0")}
                    </span>

                    <div className="min-w-0 flex-1">
                      <span
                        className="block text-[10.5px] font-bold tracking-[0.1em] uppercase"
                        style={{ color: CATEGORY_COLOUR[guide.category] }}
                      >
                        {guide.categoryLabel}
                      </span>
                      <h3 className="mt-0.5 text-[16.5px] leading-[1.3] font-bold text-[#142438] transition-[transform,color] duration-300 ease-out group-hover:translate-x-2 group-hover:text-[#0033B8] md:text-[18px]">
                        {guide.title}
                      </h3>
                      <p className="mt-1 text-[12.5px] text-[#4A5B73] sm:hidden">
                        {guide.minutes} min read
                      </p>
                    </div>

                    {/* Desktop hover thumbnail pop */}
                    <span
                      aria-hidden="true"
                      className="hidden h-12 w-16 shrink-0 -rotate-3 scale-75 overflow-hidden rounded-[10px] border border-[#E3E9EF] bg-[#E6EDF5] opacity-0 shadow-md transition-[opacity,transform] duration-350 ease-out group-hover:rotate-0 group-hover:scale-100 group-hover:opacity-100 motion-reduce:hidden lg:block"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={guide.cover}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </span>

                    <span className="hidden shrink-0 text-[13px] font-medium text-[#4A5B73] sm:inline">
                      {guide.minutes} min read
                    </span>

                    <span
                      aria-hidden="true"
                      className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[#DDE6EB] bg-white text-[#142438] transition-all duration-300 group-hover:-rotate-45 group-hover:border-[#0033B8] group-hover:bg-[#0033B8] group-hover:text-white"
                    >
                      <LuArrowRight className="h-4 w-4" />
                    </span>
                  </Link>
                ))}
              </div>

              <Link
                href={fieldNotesMeta.allGuidesHref}
                className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#0033B8] hover:text-[#002892]"
              >
                <span>{fieldNotesMeta.allGuidesLabel}</span>
                <LuArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ) : null}
        </div>

        {/* Checklist lead-capture banner (hidden in prod until real PDF URL is configured) */}
        {showBanner ? (
          <div
            data-fn="banner"
            className="mt-7 rounded-[22px] bg-[#142438] p-5 text-white md:mt-8 md:px-6 md:py-5"
          >
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-4 sm:items-center">
                <span
                  aria-hidden="true"
                  className="flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-[#FFCC0D] text-[#142438]"
                >
                  <LuClipboardList className="h-5.5 w-5.5" strokeWidth={2} />
                </span>
                <div>
                  <h3 className="text-[17px] leading-[1.3] font-bold text-white md:text-[19px]">
                    {fieldNotesMeta.checklistTitle}
                  </h3>
                  <p className="mt-0.5 text-[13.5px] text-[#C9D6E3]">
                    {fieldNotesMeta.checklistLine}
                  </p>
                </div>
              </div>

              {status === "success" ? (
                <div
                  role="status"
                  className="inline-flex h-11 items-center gap-2 rounded-[12px] bg-[#1B9800]/20 px-4 text-[14px] font-semibold text-[#A7F397]"
                >
                  <LuCheck className="h-4.5 w-4.5" aria-hidden="true" />
                  <span>Check your inbox</span>
                </div>
              ) : (
                <form
                  onSubmit={handleChecklistSubmit}
                  noValidate
                  className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row"
                >
                  <label htmlFor="checklist-email" className="sr-only">
                    Email address for the free planning checklist
                  </label>
                  {/* Honeypot field */}
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    className="hidden"
                    aria-hidden="true"
                  />
                  <input
                    id="checklist-email"
                    type="email"
                    autoComplete="email"
                    placeholder="Your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={status === "error"}
                    aria-describedby={errorMsg ? "checklist-error" : "checklist-consent"}
                    className="h-11 w-full rounded-[11px] border border-white/20 bg-white/10 px-4 text-[14px] text-white placeholder:text-[#9FB3C8] focus:border-[#FFCC0D] focus:outline-none sm:w-[240px]"
                  />
                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[11px] bg-[#FFCC0D] px-5 text-[14px] font-bold text-[#142438] transition-colors hover:bg-[#F5C000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60"
                  >
                    {status === "loading" ? (
                      <LuLoader className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : null}
                    <span>{fieldNotesMeta.checklistCta}</span>
                  </button>
                </form>
              )}
            </div>

            {errorMsg ? (
              <p
                id="checklist-error"
                role="alert"
                className="mt-2.5 text-[12.5px] font-medium text-[#FCA5A5] lg:text-right"
              >
                {errorMsg}
              </p>
            ) : (
              <p
                id="checklist-consent"
                className="mt-2.5 text-[11.5px] text-[#9FB3C8] lg:text-right"
              >
                {fieldNotesMeta.checklistConsent}
                {!checklistPdfUrl ? " · Preview until checklist PDF is uploaded." : ""}
              </p>
            )}
          </div>
        ) : null}

        <p className="sr-only" aria-live="polite">
          {liveMessage}
        </p>
      </div>
    </section>
  );
}
