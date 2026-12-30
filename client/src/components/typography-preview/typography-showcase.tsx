"use client";

import Image from "next/image";
import { useState } from "react";
import {
  LuArrowRight,
  LuCheck,
  LuCopy,
  LuMapPin,
  LuShieldCheck,
  LuShoppingBag,
} from "react-icons/lu";

import { cn } from "@/lib/utils";

type FontKey = "bricolage" | "figtree" | "jakarta" | "fustat" | "sevillana";

type FontSpec = {
  key: FontKey;
  name: string;
  cssVar: string;
  familyLabel: string;
  category: string;
  weights: readonly number[];
  note: string;
  swatch: string;
};

const FONTS: readonly FontSpec[] = [
  {
    key: "bricolage",
    name: "Bricolage Grotesque",
    cssVar: "var(--font-bricolage-grotesque), sans-serif",
    familyLabel: "--font-bricolage-grotesque",
    category: "Expressive Grotesk",
    weights: [400, 500, 600, 700],
    note: "Current --font-heading token in globals.css",
    swatch: "#0033B8",
  },
  {
    key: "figtree",
    name: "Figtree",
    cssVar: "var(--font-figtree), sans-serif",
    familyLabel: "--font-figtree",
    category: "Geometric Humanist",
    weights: [400, 500, 600, 700],
    note: "Current --font-sans default on <html>",
    swatch: "#1B9800",
  },
  {
    key: "jakarta",
    name: "Plus Jakarta Sans",
    cssVar: "var(--font-plus-jakarta-sans), sans-serif",
    familyLabel: "--font-plus-jakarta-sans",
    category: "Modern Neo-Grotesk",
    weights: [400, 500, 600, 700],
    note: "Crisp modern UI proportions",
    swatch: "#00A9E0",
  },
  {
    key: "fustat",
    name: "Fustat",
    cssVar: "var(--font-fustat), sans-serif",
    familyLabel: "--font-fustat",
    category: "Clean Technical Sans",
    weights: [400, 500, 600, 700],
    note: "Used in Admin panel & Sonner toasts",
    swatch: "#5A4FCF",
  },
  {
    key: "sevillana",
    name: "Sevillana",
    cssVar: "var(--font-sevillana), cursive",
    familyLabel: "--font-sevillana",
    category: "Display Script",
    weights: [400],
    note: "Loaded in weight 400 only (decorative accent)",
    swatch: "#D99A00",
  },
];

const SECTIONS = [
  { id: "hero-heading", num: "01", label: "Hero Heading" },
  { id: "section-headings", num: "02", label: "Section Headings" },
  { id: "body-text", num: "03", label: "Body Text" },
  { id: "navigation", num: "04", label: "Navigation" },
  { id: "buttons", num: "05", label: "Buttons" },
  { id: "ecommerce-ui", num: "06", label: "E-commerce UI" },
  { id: "sports-infra-ui", num: "07", label: "Sports Infra UI" },
] as const;

type RoleKey = "headings" | "body" | "nav" | "buttons" | "shop" | "stats";

const ROLE_LABELS: Record<RoleKey, string> = {
  headings: "Headings",
  body: "Body text",
  nav: "Navigation",
  buttons: "Buttons",
  shop: "Product cards",
  stats: "Statistics",
};

function FontHeader({ font }: { font: FontSpec }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-2 border-b border-[#E6ECF2] pb-3">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="size-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: font.swatch }}
          />
          <p className="truncate text-[14px] font-bold text-[#142438]">
            {font.name}
          </p>
        </div>
        <p className="mt-0.5 text-[11.5px] font-medium text-[#64748B]">
          {font.category} · {font.weights.length === 1 ? "400 only" : "400–700"}
        </p>
      </div>
      <span className="shrink-0 rounded-md bg-[#F1F5F9] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#4A5B73]">
        Aa
      </span>
    </div>
  );
}

function SectionHeading({
  id,
  num,
  title,
  desc,
}: {
  id: string;
  num: string;
  title: string;
  desc: string;
}) {
  return (
    <div id={id} className="scroll-mt-28 border-b border-[#DCE2E8] pb-4">
      <p className="inline-flex items-center gap-2 text-[11.5px] font-bold tracking-[0.14em] text-[#0033B8] uppercase">
        <span aria-hidden="true" className="size-2 bg-[#0033B8]" />
        <span>
          {num} · {title}
        </span>
      </p>
      <p className="mt-1.5 max-w-[680px] text-[14.5px] text-[#4A5B73]">{desc}</p>
    </div>
  );
}

export function TypographyShowcase() {
  const [viewMode, setViewMode] = useState<"all" | "pair">("all");
  const [pairLeft, setPairLeft] = useState<FontKey>("bricolage");
  const [pairRight, setPairRight] = useState<FontKey>("figtree");
  const [copied, setCopied] = useState(false);

  const [picks, setPicks] = useState<Record<RoleKey, FontKey>>({
    headings: "bricolage",
    body: "figtree",
    nav: "figtree",
    buttons: "jakarta",
    shop: "figtree",
    stats: "bricolage",
  });

  const activeFonts =
    viewMode === "all"
      ? FONTS
      : FONTS.filter((f) => f.key === pairLeft || f.key === pairRight);

  const gridClass =
    viewMode === "all"
      ? "grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-5"
      : "grid grid-cols-1 gap-6 lg:grid-cols-2";

  function copyPicks() {
    const getName = (k: FontKey) => FONTS.find((f) => f.key === k)?.name ?? k;
    const summary = (Object.keys(ROLE_LABELS) as RoleKey[])
      .map((role) => `${ROLE_LABELS[role]}: ${getName(picks[role])}`)
      .join("\n");
    navigator.clipboard?.writeText(summary).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#142438]">
      {/* Page intro */}
      <header className="border-b border-[#DCE2E8] bg-white">
        <div className="mx-auto max-w-[1440px] px-5 py-10 md:px-10 lg:py-14">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="inline-flex items-center gap-2 text-[11.5px] font-bold tracking-[0.16em] text-[#0033B8] uppercase">
                <span aria-hidden="true" className="size-2 bg-[#0033B8]" />
                <span>Isolated Typography Preview</span>
              </p>
              <h1
                style={{ fontFamily: "var(--font-bricolage-grotesque), sans-serif" }}
                className="mt-3 text-[34px] leading-[1.06] font-bold tracking-[-0.03em] text-[#142438] sm:text-[46px]"
              >
                GoPlay Infra — Font Comparison Lab
              </h1>
              <p className="mt-3 max-w-[680px] text-[15.5px] leading-[1.6] text-[#4A5B73]">
                Side-by-side comparison using the exact five Google Fonts loaded
                in <code className="rounded bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[13px]">layout.tsx</code>.
                Every section uses identical sample content so you can judge
                readability, personality and visual hierarchy cleanly.
              </p>
            </div>

            {/* Mode toggle */}
            <div className="flex flex-wrap items-center gap-3">
              <div
                role="group"
                aria-label="Comparison view mode"
                className="inline-flex rounded-full border border-[#DCE2E8] bg-[#F5F7FA] p-1"
              >
                <button
                  type="button"
                  onClick={() => setViewMode("all")}
                  className={cn(
                    "cursor-pointer rounded-full px-4 py-2 text-[13px] font-semibold transition-colors",
                    viewMode === "all"
                      ? "bg-[#142438] text-white"
                      : "text-[#4A5B73] hover:text-[#142438]",
                  )}
                >
                  All 5 side by side
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("pair")}
                  className={cn(
                    "cursor-pointer rounded-full px-4 py-2 text-[13px] font-semibold transition-colors",
                    viewMode === "pair"
                      ? "bg-[#142438] text-white"
                      : "text-[#4A5B73] hover:text-[#142438]",
                  )}
                >
                  Compare 2 large
                </button>
              </div>
            </div>
          </div>

          {/* Font chips legend */}
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {FONTS.map((font) => (
              <div
                key={font.key}
                className="rounded-xl border border-[#E6ECF2] bg-[#FAFBFD] p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:bg-white hover:shadow-xs"
              >
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="size-2.5 rounded-full"
                    style={{ backgroundColor: font.swatch }}
                  />
                  <span className="truncate text-[13.5px] font-bold text-[#142438]">
                    {font.name}
                  </span>
                </div>
                <p
                  style={{ fontFamily: font.cssVar }}
                  className="mt-2 text-[24px] leading-tight font-semibold text-[#142438]"
                >
                  Ag 01–99
                </p>
                <p className="mt-1 text-[11.5px] text-[#64748B]">{font.note}</p>
              </div>
            ))}
          </div>

          {/* Pair pickers */}
          {viewMode === "pair" && (
            <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-[#DCE2E8] bg-[#EEF3FD]/60 p-3.5">
              <label className="flex items-center gap-2 text-[13px] font-semibold text-[#142438]">
                <span>Left:</span>
                <select
                  value={pairLeft}
                  onChange={(e) => setPairLeft(e.target.value as FontKey)}
                  className="h-9 rounded-lg border border-[#CBD5E1] bg-white px-3 text-[13px] font-medium"
                >
                  {FONTS.map((f) => (
                    <option key={f.key} value={f.key}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2 text-[13px] font-semibold text-[#142438]">
                <span>Right:</span>
                <select
                  value={pairRight}
                  onChange={(e) => setPairRight(e.target.value as FontKey)}
                  className="h-9 rounded-lg border border-[#CBD5E1] bg-white px-3 text-[13px] font-medium"
                >
                  {FONTS.map((f) => (
                    <option key={f.key} value={f.key}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
        </div>
      </header>

      {/* Sticky jump bar */}
      <nav
        aria-label="Typography comparison sections"
        className="sticky top-[58px] z-30 border-b border-[#DCE2E8] bg-white/95 backdrop-blur-md lg:top-[60px]"
      >
        <div className="mx-auto flex max-w-[1440px] items-center gap-1 overflow-x-auto px-5 py-2.5 md:px-10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold whitespace-nowrap text-[#4A5B73] transition-colors hover:bg-[#F1F5F9] hover:text-[#142438]"
            >
              <span className="text-[10.5px] font-bold text-[#94A3B8] tabular-nums">
                {s.num}
              </span>
              <span>{s.label}</span>
            </a>
          ))}
        </div>
      </nav>

      {/* Main comparison sections */}
      <main className="mx-auto max-w-[1440px] space-y-16 px-5 py-12 md:px-10 lg:py-16">
        {/* 01 Hero Heading */}
        <section className="space-y-6">
          <SectionHeading
            id="hero-heading"
            num="01"
            title="Hero Heading"
            desc="Large display headline across weights 400, 500, 600 and 700 (Sevillana is loaded at 400 only)."
          />
          <div className={gridClass}>
            {activeFonts.map((font) => (
              <div
                key={font.key}
                className="flex flex-col rounded-2xl border border-[#DCE2E8] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <FontHeader font={font} />
                <div style={{ fontFamily: font.cssVar }} className="space-y-5">
                  <p className="text-[30px] leading-[1.06] font-bold tracking-[-0.03em] text-[#142438]">
                    Built for champions.{" "}
                    <span className="text-[#0033B8]">Ready for every match.</span>
                  </p>
                  <div className="space-y-2 border-t border-[#F1F5F9] pt-4">
                    {font.weights.map((w) => (
                      <div key={w} className="flex items-baseline justify-between gap-2">
                        <span
                          className="text-[17px] leading-snug text-[#142438]"
                          style={{ fontWeight: w }}
                        >
                          Sports Grounds
                        </span>
                        <span className="font-mono text-[10px] font-semibold text-[#94A3B8]">
                          {w}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 02 Section Headings */}
        <section className="space-y-6">
          <SectionHeading
            id="section-headings"
            num="02"
            title="Section Headings (H1–H4)"
            desc="Visual hierarchy across real heading scales using inline font overrides so every font stays authentic."
          />
          <div className={gridClass}>
            {activeFonts.map((font) => (
              <div
                key={font.key}
                className="rounded-2xl border border-[#DCE2E8] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <FontHeader font={font} />
                <div className="space-y-4">
                  <div>
                    <span className="font-mono text-[10px] font-semibold text-[#94A3B8]">
                      H1 · 34px / 700
                    </span>
                    <h1
                      style={{ fontFamily: font.cssVar }}
                      className="text-[32px] leading-[1.08] font-bold tracking-[-0.03em] text-[#142438]"
                    >
                      Grounds we built.
                    </h1>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] font-semibold text-[#94A3B8]">
                      H2 · 26px / 600
                    </span>
                    <h2
                      style={{ fontFamily: font.cssVar }}
                      className="text-[24px] leading-[1.12] font-semibold tracking-[-0.025em] text-[#142438]"
                    >
                      Built for every sport.
                    </h2>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] font-semibold text-[#94A3B8]">
                      H3 · 19px / 600
                    </span>
                    <h3
                      style={{ fontFamily: font.cssVar }}
                      className="text-[19px] leading-[1.2] font-semibold tracking-[-0.015em] text-[#142438]"
                    >
                      Multi-sport acrylic courts
                    </h3>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] font-semibold text-[#94A3B8]">
                      H4 · 15px / 600
                    </span>
                    <h4
                      style={{ fontFamily: font.cssVar }}
                      className="text-[15px] leading-[1.3] font-semibold text-[#0033B8]"
                    >
                      Drainage &amp; sub-base grading
                    </h4>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 03 Body Text */}
        <section className="space-y-6">
          <SectionHeading
            id="body-text"
            num="03"
            title="Body Text & Supporting Copy"
            desc="Paragraph clarity, letter spacing, and long-form comfort at 16px, 14px, and 12.5px caption sizes."
          />
          <div className={gridClass}>
            {activeFonts.map((font) => (
              <div
                key={font.key}
                className="rounded-2xl border border-[#DCE2E8] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <FontHeader font={font} />
                <div style={{ fontFamily: font.cssVar }} className="space-y-3.5">
                  <p className="text-[15.5px] leading-[1.62] text-[#142438]">
                    We design, supply and install sports surfaces, play areas,
                    courts, fitness zones and school furniture across India.
                  </p>
                  <p className="text-[13.5px] leading-[1.6] text-[#4A5B73]">
                    One crew handles site surveys, base levelling, drainage,
                    multi-layer surfacing and crisp game markings before
                    handover day.
                  </p>
                  <p className="border-t border-[#F1F5F9] pt-3 text-[12px] leading-[1.5] text-[#64748B]">
                    Caption: Free site visit across India · Written quote after
                    measurement.
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 04 Navigation */}
        <section className="space-y-6">
          <SectionHeading
            id="navigation"
            num="04"
            title="Navigation"
            desc="Realistic navbar bar items, NEW tag, active state and dropdown link readability."
          />
          <div className="space-y-4">
            {activeFonts.map((font) => (
              <div
                key={font.key}
                className="rounded-2xl border border-[#DCE2E8] bg-white px-5 py-4 transition-all duration-200 hover:border-[#CBD5E1] hover:shadow-sm"
              >
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="size-2.5 rounded-full"
                      style={{ backgroundColor: font.swatch }}
                    />
                    <span className="text-[13px] font-bold text-[#142438]">
                      {font.name}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-[#64748B]">
                    {font.category}
                  </span>
                </div>

                <div
                  style={{ fontFamily: font.cssVar }}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E6ECF2] bg-[#FAFBFD] px-4 py-3"
                >
                  <span className="text-[16px] font-bold tracking-[-0.02em] text-[#142438]">
                    goPLAY
                  </span>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[14.5px] font-medium text-[#142438]">
                    <span className="hover:text-[#0033B8]">About</span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#0033B8] underline underline-offset-8">
                      Products &amp; Services
                      <span className="nav-caret" />
                    </span>
                    <span className="inline-flex items-center gap-1.5 hover:text-[#0033B8]">
                      Projects
                      <span className="nav-caret" />
                    </span>
                    <span className="inline-flex items-center gap-1.5 hover:text-[#0033B8]">
                      Industries
                      <span className="nav-caret" />
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      Shop
                      <span className="rounded bg-[#FFCC0D] px-1.5 py-0.5 text-[9.5px] leading-none font-extrabold text-[#142438] uppercase">
                        NEW
                      </span>
                    </span>
                    <span className="hover:text-[#0033B8]">Contact</span>
                  </div>
                  <span className="inline-flex h-9 items-center rounded-full border border-[#DCE2E8] bg-white px-4 text-[13px] font-medium text-[#64748B]">
                    Search &ldquo;Cricket turf&rdquo;
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 05 Buttons */}
        <section className="space-y-6">
          <SectionHeading
            id="buttons"
            num="05"
            title="Buttons & CTAs"
            desc="Primary, secondary (buy/success), outline and accent buttons with subtle hover animations."
          />
          <div className={gridClass}>
            {activeFonts.map((font) => (
              <div
                key={font.key}
                className="rounded-2xl border border-[#DCE2E8] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <FontHeader font={font} />
                <div
                  style={{ fontFamily: font.cssVar }}
                  className="flex flex-col gap-2.5"
                >
                  <button
                    type="button"
                    className="group inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0033B8] px-5 text-[14px] font-semibold text-white transition-all hover:bg-[#002899]"
                  >
                    <span>Get a free quote</span>
                    <LuArrowRight
                      aria-hidden
                      className="size-4 transition-transform group-hover:translate-x-0.5"
                    />
                  </button>
                  <button
                    type="button"
                    className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1B9800] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#157A00]"
                  >
                    <LuShoppingBag aria-hidden className="size-4" />
                    <span>Add to cart</span>
                  </button>
                  <button
                    type="button"
                    className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-[#142438] bg-white px-5 text-[14px] font-semibold text-[#142438] transition-colors hover:bg-[#142438] hover:text-white"
                  >
                    View all projects
                  </button>
                  <button
                    type="button"
                    className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full bg-[#FFCC0D] px-5 text-[14px] font-bold text-[#142438] transition-transform hover:-translate-y-0.5"
                  >
                    Book site visit
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 06 E-commerce UI */}
        <section className="space-y-6">
          <SectionHeading
            id="ecommerce-ui"
            num="06"
            title="E-commerce UI (Shop Product Card)"
            desc="Identical jersey product card comparing name, description, rupee pricing, sizes and action buttons."
          />
          <div className={gridClass}>
            {activeFonts.map((font) => (
              <article
                key={font.key}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#DCE2E8] bg-white transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="px-4 pt-4">
                  <FontHeader font={font} />
                </div>

                <div className="relative mx-4 h-[160px] overflow-hidden rounded-xl bg-[#EEF3FD]">
                  <Image
                    src="/images/photos/polo-blue.webp"
                    alt="Dry-fit team jersey"
                    fill
                    sizes="280px"
                    className="object-contain p-3 transition-transform duration-300 group-hover:scale-105"
                  />
                  <span
                    style={{ fontFamily: font.cssVar }}
                    className="absolute top-2.5 left-2.5 rounded-full bg-white px-2.5 py-0.5 text-[10.5px] font-bold text-[#0033B8] shadow-xs"
                  >
                    Name + number
                  </span>
                </div>

                <div
                  style={{ fontFamily: font.cssVar }}
                  className="flex flex-1 flex-col p-4"
                >
                  <p className="text-[10.5px] font-bold tracking-[0.12em] text-[#64748B] uppercase">
                    T-SHIRT · JERSEY
                  </p>
                  <h3 className="mt-1 text-[17px] leading-snug font-bold text-[#142438]">
                    Dry-fit team jersey
                  </h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[#4A5B73]">
                    Breathable match jersey with custom back print and school
                    crest option.
                  </p>

                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-[18px] font-bold text-[#142438] tabular-nums">
                      ₹699
                    </span>
                    <span className="text-[12.5px] text-[#94A3B8] line-through tabular-nums">
                      ₹999
                    </span>
                    <span className="text-[11px] font-bold text-[#1B9800]">
                      30% OFF
                    </span>
                  </div>

                  <div className="mt-3 flex gap-1.5">
                    {["S", "M", "L", "XL"].map((sz, i) => (
                      <span
                        key={sz}
                        className={cn(
                          "inline-flex h-7 min-w-8 items-center justify-center rounded-md border text-[11.5px] font-semibold",
                          i === 1
                            ? "border-[#142438] bg-[#142438] text-white"
                            : "border-[#DCE2E8] text-[#142438]",
                        )}
                      >
                        {sz}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 flex gap-2 pt-1">
                    <button
                      type="button"
                      className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center rounded-full bg-[#1B9800] px-3 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#157A00]"
                    >
                      Add to cart
                    </button>
                    <button
                      type="button"
                      className="inline-flex h-10 cursor-pointer items-center justify-center rounded-full border border-[#DCE2E8] px-3 text-[12.5px] font-semibold text-[#142438] transition-colors hover:border-[#142438]"
                    >
                      Buy now
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 07 Sports Infrastructure UI */}
        <section className="space-y-6">
          <SectionHeading
            id="sports-infra-ui"
            num="07"
            title="Sports Infrastructure UI"
            desc="Performance statistics, facility title card, technical labels and tabular numeric alignment."
          />
          <div className={gridClass}>
            {activeFonts.map((font) => (
              <div
                key={font.key}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#DCE2E8] bg-white transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="px-4 pt-4">
                  <FontHeader font={font} />
                </div>

                <div className="relative mx-4 h-[130px] overflow-hidden rounded-xl bg-[#142438]">
                  <Image
                    src="/images/photos/football-corner.webp"
                    alt="Corner of a green artificial turf football pitch with a goal"
                    fill
                    sizes="280px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1626]/85 via-[#0B1626]/20 to-transparent" />
                  <span
                    style={{ fontFamily: font.cssVar }}
                    className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 text-[11.5px] font-semibold text-white"
                  >
                    <LuMapPin aria-hidden className="size-3 text-[#FFCC0D]" />
                    Jaipur, Rajasthan
                  </span>
                </div>

                <div style={{ fontFamily: font.cssVar }} className="p-4">
                  <p className="inline-flex items-center gap-1.5 text-[10.5px] font-bold tracking-[0.14em] text-[#0033B8] uppercase">
                    <LuShieldCheck aria-hidden className="size-3.5" />
                    ARTIFICIAL TURF
                  </p>
                  <h3 className="mt-1 text-[18px] leading-tight font-bold text-[#142438]">
                    School Football Turf
                  </h3>

                  {/* Stats grid */}
                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#F5F7FA] p-3">
                    <div>
                      <p className="text-[22px] leading-none font-bold tracking-[-0.02em] text-[#0033B8] tabular-nums">
                        18,000
                      </p>
                      <p className="mt-1 text-[10.5px] font-semibold text-[#64748B] uppercase">
                        sq ft area
                      </p>
                    </div>
                    <div>
                      <p className="text-[22px] leading-none font-bold tracking-[-0.02em] text-[#142438] tabular-nums">
                        400 m
                      </p>
                      <p className="mt-1 text-[10.5px] font-semibold text-[#64748B] uppercase">
                        PU track
                      </p>
                    </div>
                    <div>
                      <p className="text-[22px] leading-none font-bold tracking-[-0.02em] text-[#1B9800] tabular-nums">
                        99.4%
                      </p>
                      <p className="mt-1 text-[10.5px] font-semibold text-[#64748B] uppercase">
                        grip index
                      </p>
                    </div>
                    <div>
                      <p className="text-[22px] leading-none font-bold tracking-[-0.02em] text-[#142438] tabular-nums">
                        06
                      </p>
                      <p className="mt-1 text-[10.5px] font-semibold text-[#64748B] uppercase">
                        weeks build
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {["Multi-layer shock pad", "Edge drainage"].map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-[#E6ECF2] px-2 py-0.5 text-[10.5px] font-semibold text-[#4A5B73]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive Pairing Decision Builder */}
        <section className="rounded-[24px] border border-[#DCE2E8] bg-white p-6 shadow-xs lg:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E6ECF2] pb-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-[11px] font-bold tracking-[0.14em] text-[#0033B8] uppercase">
                Final Font Selection
              </p>
              <h2
                style={{ fontFamily: "var(--font-bricolage-grotesque), sans-serif" }}
                className="mt-1 text-[24px] font-bold tracking-[-0.02em] text-[#142438]"
              >
                Pick your preferred pairing
              </h2>
            </div>
            <button
              type="button"
              onClick={copyPicks}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#142438] px-5 text-[13px] font-bold text-white transition-colors hover:bg-[#0033B8]"
            >
              {copied ? (
                <>
                  <LuCheck aria-hidden className="size-4 text-[#FFCC0D]" />
                  <span>Copied selection</span>
                </>
              ) : (
                <>
                  <LuCopy aria-hidden className="size-4" />
                  <span>Copy my picks</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(Object.keys(ROLE_LABELS) as RoleKey[]).map((role) => (
              <label
                key={role}
                className="flex flex-col gap-1.5 rounded-xl border border-[#E6ECF2] bg-[#FAFBFD] p-3.5"
              >
                <span className="text-[11.5px] font-bold tracking-[0.08em] text-[#64748B] uppercase">
                  {ROLE_LABELS[role]}
                </span>
                <select
                  value={picks[role]}
                  onChange={(e) =>
                    setPicks((prev) => ({
                      ...prev,
                      [role]: e.target.value as FontKey,
                    }))
                  }
                  className="h-10 cursor-pointer rounded-lg border border-[#DCE2E8] bg-white px-3 text-[13.5px] font-semibold text-[#142438]"
                >
                  {FONTS.map((f) => (
                    <option key={f.key} value={f.key}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
