"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LuArrowRight } from "react-icons/lu";

import { FlapImage } from "@/components/ui/flap-image";
import { SplitFlap } from "@/components/ui/split-flap";
import { sectorQuote, sectors, trustedMeta } from "@/content/about";
import { useReveal } from "@/lib/motion/use-reveal";
import { cn } from "@/lib/utils";

const TRUSTED_LIGHT_BG_STYLE: React.CSSProperties = {
  backgroundColor: "#F3F4F1",
  backgroundImage:
    "radial-gradient(ellipse 56% 42% at 38% 0%, rgba(0, 169, 224, 0.14) 0%, rgba(0, 169, 224, 0.04) 42%, transparent 72%)",
};

function formatGrounds(grounds: number | null, isDev: boolean): string {
  if (typeof grounds === "number") {
    return String(Math.min(99, Math.max(0, grounds))).padStart(2, "0");
  }
  return isDev ? "XX" : "--";
}

function toTitleCase(value: string): string {
  return value
    .toLowerCase()
    .replace(/\b[a-z]/g, (ch) => ch.toUpperCase());
}

function formatClock24(date: Date): string {
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function TrustedBoard() {
  const isDev = process.env.NODE_ENV !== "production";
  const sectionRef = useRef<HTMLElement>(null);
  const desktopRowRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const mobileRowRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [prevSrc, setPrevSrc] = useState<string | null>(null);
  const [flipCount, setFlipCount] = useState(0);
  const [boardTrigger, setBoardTrigger] = useState(0);
  const [announce, setAnnounce] = useState("");
  const [localTime, setLocalTime] = useState("--:--");

  // Client-only live clock so Next.js 16 cacheComponents never evaluates Date during SSR.
  useEffect(() => {
    const tick = () => setLocalTime(formatClock24(new Date()));
    const rafId = window.requestAnimationFrame(tick);
    const id = window.setInterval(tick, 15000);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearInterval(id);
    };
  }, []);

  useReveal(sectionRef, {
    start: "top 80%",
    build: (tl, q) => {
      const pill = q('[data-tb="pill"]');
      const heading = q('[data-tb="heading"]');
      const heroFlap = q('[data-tb="hero-flap"]');
      const side = q('[data-tb="side"]');
      const board = q('[data-tb="board"]');
      const panel = q('[data-tb="panel"]');
      const bottom = q('[data-tb="bottom"]');

      if (pill.length) {
        tl.fromTo(
          pill,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" },
          0,
        );
      }
      if (heading.length) {
        tl.fromTo(
          heading,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" },
          0.1,
        );
      }
      if (heroFlap.length) {
        tl.fromTo(
          heroFlap,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" },
          0.18,
        );
      }
      if (side.length) {
        tl.fromTo(
          side,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" },
          0.22,
        );
      }
      if (board.length) {
        tl.fromTo(
          board,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.65, ease: "power3.out" },
          0.28,
        );
      }
      if (panel.length) {
        tl.fromTo(
          panel,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.65, ease: "power3.out" },
          0.34,
        );
      }
      if (bottom.length) {
        tl.fromTo(
          bottom,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" },
          0.42,
        );
      }

      tl.call(
        () => {
          setBoardTrigger((n) => n + 1);
        },
        undefined,
        0.2,
      );
    },
  });

  const active = sectors[activeIdx] ?? sectors[0];
  const counterLabel = `${String(activeIdx + 1).padStart(2, "0")} / ${String(
    sectors.length,
  ).padStart(2, "0")}`;

  const selectSector = (nextIdx: number, fromUser = true) => {
    if (nextIdx === activeIdx) return;
    setPrevSrc(active.photo);
    setActiveIdx(nextIdx);
    setFlipCount((n) => n + 1);
    if (fromUser) {
      setAnnounce(`Trusted on the ground by ${sectors[nextIdx].word}`);
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number,
    refs: React.MutableRefObject<Array<HTMLButtonElement | null>>,
  ) => {
    const last = sectors.length - 1;
    let next = idx;
    if (e.key === "ArrowDown") {
      next = idx === last ? 0 : idx + 1;
    } else if (e.key === "ArrowUp") {
      next = idx === 0 ? last : idx - 1;
    } else if (e.key === "Home") {
      next = 0;
    } else if (e.key === "End") {
      next = last;
    } else {
      return;
    }
    e.preventDefault();
    selectSector(next, true);
    refs.current[next]?.focus();
  };

  const hasLogos = active.logos.length > 0;
  const showLogoStrip = hasLogos || isDev;
  const showQuoteCard = sectorQuote !== null || isDev;

  return (
    <section
      ref={sectionRef}
      id="trusted-on-the-ground"
      data-section="08"
      data-name="Trusted on the ground"
      data-theme="light"
      data-thread="08"
      style={TRUSTED_LIGHT_BG_STYLE}
      className="relative overflow-hidden py-10 text-[#142438] lg:py-12"
    >
      <div aria-live="polite" className="sr-only">
        {announce}
      </div>

      <div className="mx-auto max-w-[1328px] px-5 md:px-10 lg:px-14">
        {/* Eyebrow pill (white capsule with cyan chip on light background) */}
        <div
          data-tb="pill"
          className="inline-flex items-center gap-2.5 rounded-full border border-[#E1E4DF] bg-white py-1 pl-1 pr-3.5 text-[13px] font-medium text-[#142438] shadow-[0_2px_8px_rgba(11,22,38,0.04)]"
        >
          <span className="inline-flex h-[22px] items-center justify-center rounded-full bg-[#00A9E0] px-2 text-[11px] font-bold tracking-wide text-white tabular-nums">
            {trustedMeta.number}
          </span>
          <span>{trustedMeta.eyebrow}</span>
        </div>

        {/* Heading + Hero Split-Flap + Side Copy */}
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_340px] lg:items-end lg:gap-8 xl:grid-cols-[1fr_430px]">
          <div>
            <h2
              data-tb="heading"
              className="text-[32px] font-semibold leading-[1.08] tracking-[-0.02em] text-[#142438] sm:text-[40px] lg:text-[44px]"
            >
              {trustedMeta.heading}
            </h2>
            <div data-tb="hero-flap" className="mt-3.5 overflow-x-auto pb-1">
              <SplitFlap
                text={active.word}
                width={9}
                size="hero"
                tone="yellow"
                trigger={boardTrigger}
                className="drop-shadow-[0_10px_20px_rgba(11,22,38,0.16)]"
              />
            </div>
          </div>

          <p
            data-tb="side"
            className="max-w-[380px] text-[15px] leading-[1.55] text-[#4A5B73] sm:text-[16px] lg:pb-2"
          >
            <span className="md:hidden">
              Five kinds of places, one way of building.
            </span>
            <span className="hidden md:inline">{trustedMeta.sideText}</span>
          </p>
        </div>

        {/* ===== TABLET & DESKTOP LAYOUT (≥768px) ===== */}
        {/* Tablet: board full width, photo + logos in 2 cols below. Desktop (xl): side by side */}
        <div className="mt-8 hidden md:grid md:grid-cols-1 md:items-start md:gap-6 xl:grid-cols-[minmax(0,1fr)_430px] 2xl:grid-cols-[minmax(0,1fr)_450px]">
          {/* Solari Grounds Board (dark physical unit on light wall) */}
          <div
            data-tb="board"
            data-thread-anchor="08"
            className="overflow-x-auto rounded-[22px] border border-[#0B1626]/20 bg-[#070D18] shadow-[0_24px_56px_rgba(11,22,38,0.18)]"
          >
            {/* Board header */}
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4 text-[11.5px] font-semibold tracking-[0.12em]">
              <div className="flex items-center gap-3">
                <span className="text-white">{trustedMeta.boardBrand}</span>
                <span className="text-[#7890A8]">{trustedMeta.boardSub}</span>
              </div>
              <div className="flex items-center gap-2 font-mono tabular-nums">
                <span className="text-[#7890A8]">LOCAL TIME</span>
                <span className="text-[14px] font-bold text-[#FFCC0D]">
                  {localTime}
                </span>
              </div>
            </div>

            {/* Column labels */}
            <div className="grid grid-cols-[14px_30px_1fr_1fr_34px] items-center gap-3 px-5 pb-2 pt-3.5 text-[10px] font-semibold tracking-[0.14em] text-[#7890A8]">
              <span aria-hidden="true" />
              <span>NO.</span>
              <span>SECTOR</span>
              <span>WHAT WE BUILD</span>
              <span className="text-right">GROUNDS</span>
            </div>

            {/* Rows */}
            <div
              role="listbox"
              aria-label="Sectors GoPlay builds for"
              className="flex flex-col gap-1.5 px-2.5 pb-3.5"
            >
              {sectors.map((sector, idx) => {
                const isActive = idx === activeIdx;
                const noLabel = String(idx + 1).padStart(2, "0");
                const groundsLabel = formatGrounds(sector.grounds, isDev);
                const cellTone = isActive ? "activeRow" : "board";

                return (
                  <button
                    key={sector.slug}
                    ref={(el) => {
                      desktopRowRefs.current[idx] = el;
                    }}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    tabIndex={isActive ? 0 : -1}
                    onMouseEnter={() => selectSector(idx, true)}
                    onFocus={() => selectSector(idx, true)}
                    onClick={() => selectSector(idx, true)}
                    onKeyDown={(e) => handleKeyDown(e, idx, desktopRowRefs)}
                    className={cn(
                      "grid w-full grid-cols-[14px_30px_1fr_1fr_34px] items-center gap-3 rounded-[12px] px-2.5 py-2.5 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCC0D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070D18]",
                      isActive
                        ? "bg-[#FFCC0D] shadow-[0_6px_18px_rgba(255,204,13,0.22)]"
                        : "hover:bg-white/[0.04]",
                    )}
                  >
                    {/* Status lamp */}
                    <span className="flex items-center justify-center">
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-2 w-2 rounded-full",
                          isActive
                            ? "flap-lamp-blink bg-[#0B1626]"
                            : "bg-[#22C55E] shadow-[0_0_8px_rgba(34,197,94,0.8)]",
                        )}
                      />
                    </span>

                    <SplitFlap
                      text={noLabel}
                      width={2}
                      size="board"
                      tone={cellTone}
                      trigger={boardTrigger}
                      rowDelay={idx * 4}
                    />
                    <SplitFlap
                      text={sector.name}
                      width={18}
                      size="board"
                      tone={cellTone}
                      trigger={boardTrigger}
                      rowDelay={idx * 4}
                    />
                    <SplitFlap
                      text={sector.build}
                      width={17}
                      size="board"
                      tone={cellTone}
                      trigger={boardTrigger}
                      rowDelay={idx * 4}
                    />
                    <div className="flex justify-end">
                      <SplitFlap
                        text={groundsLabel}
                        width={2}
                        size="board"
                        tone={cellTone}
                        trigger={boardTrigger}
                        rowDelay={idx * 4}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Board footer */}
            <div className="flex items-center justify-between border-t border-white/[0.08] px-5 py-3 text-[10.5px] font-semibold tracking-[0.12em]">
              <span className="text-[#7890A8]">
                {isDev ? trustedMeta.boardFootnote : "PAN-INDIA DELIVERY"}
              </span>
              <span className="inline-flex items-center gap-2 text-[#5BC94A]">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[#5BC94A]"
                />
                ON GROUND
              </span>
            </div>
          </div>

          {/* Right column: dark Photo panel + white Logo tiles */}
          <div
            data-tb="panel"
            className="grid gap-5 md:grid-cols-[1.25fr_1fr] md:items-center xl:flex xl:flex-col xl:items-stretch xl:gap-0"
          >
            <div className="relative h-[276px] overflow-hidden rounded-[20px] border border-[#0B1626]/15 bg-[#0E1828] shadow-[0_20px_44px_rgba(11,22,38,0.16)] xl:h-[296px]">
              <FlapImage
                src={active.photo}
                prevSrc={prevSrc}
                alt={`${toTitleCase(active.name)} ground photo`}
                flipKey={`${active.slug}-${flipCount}`}
                cols={4}
                rows={3}
                className="h-full w-full"
              />

              {/* Readability scrim */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070D18]/92 via-[#070D18]/28 to-[#070D18]/35"
              />

              {/* Counter */}
              <div className="pointer-events-none absolute left-4 top-3.5 rounded-md bg-[#070D18]/65 px-2 py-0.5 font-mono text-[11px] font-semibold tracking-[0.12em] text-white/95 backdrop-blur-xs tabular-nums">
                {counterLabel}
              </div>

              {/* Bottom caption */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4">
                <div className="mb-1.5 inline-flex items-center gap-2 text-[10.5px] font-bold tracking-[0.14em] text-[#FFCC0D]">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[#5BC94A]"
                  />
                  NOW SHOWING
                </div>
                <div className="mb-1.5 overflow-hidden">
                  <SplitFlap
                    text={active.name}
                    width={18}
                    size="panel"
                    tone="board"
                    trigger={flipCount + boardTrigger}
                  />
                </div>
                <p className="text-[13px] leading-[1.4] text-white/85">
                  {active.line}
                </p>
              </div>
            </div>

            {/* White logo tiles on light wall */}
            {showLogoStrip ? (
              <div className="xl:mt-3.5">
                <div className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
                  {hasLogos
                    ? active.logos.slice(0, 4).map((logo) => (
                        <div
                          key={logo.name}
                          className="flex h-[54px] items-center justify-center rounded-[12px] border border-[#E1E4DF] bg-white px-3 shadow-[0_2px_6px_rgba(11,22,38,0.03)]"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={logo.src}
                            alt={`${logo.name} logo`}
                            className="max-h-7 w-auto opacity-80"
                          />
                        </div>
                      ))
                    : Array.from({ length: 4 }).map((_, i) => (
                        <div
                          key={i}
                          className="flex h-[54px] items-center justify-center rounded-[12px] border border-[#E1E4DF] bg-white text-[11px] font-medium text-[#7A8899] shadow-[0_2px_6px_rgba(11,22,38,0.03)]"
                        >
                          Client logo
                        </div>
                      ))}
                </div>
                <p className="mt-2 text-[11.5px] text-[#5A6B80]">
                  Client logos for {active.name.toLowerCase()} shown with permission
                </p>
              </div>
            ) : null}
          </div>
        </div>

        {/* ===== MOBILE LAYOUT (<768px) ===== */}
        <div className="mt-6 flex flex-col gap-4 md:hidden">
          {/* Dark photo panel */}
          <div
            data-tb="panel"
            className="relative h-[240px] overflow-hidden rounded-[18px] border border-[#0B1626]/15 bg-[#0E1828] shadow-[0_16px_36px_rgba(11,22,38,0.14)] sm:h-[260px]"
          >
            <FlapImage
              src={active.photo}
              prevSrc={prevSrc}
              alt={`${toTitleCase(active.name)} ground photo`}
              flipKey={`m-${active.slug}-${flipCount}`}
              cols={4}
              rows={3}
              className="h-full w-full"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070D18]/92 via-[#070D18]/28 to-[#070D18]/35"
            />
            <div className="pointer-events-none absolute left-3.5 top-3 rounded-md bg-[#070D18]/65 px-2 py-0.5 font-mono text-[11px] font-semibold tracking-[0.1em] text-white/95 tabular-nums">
              {counterLabel}
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3.5">
              <div className="mb-1 inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[#FFCC0D]">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[#5BC94A]"
                />
                NOW SHOWING
              </div>
              <div className="mb-1 overflow-x-auto">
                <SplitFlap
                  text={active.name}
                  width={18}
                  size="mobile"
                  tone="board"
                  trigger={flipCount + boardTrigger}
                />
              </div>
              <p className="text-[12.5px] leading-[1.4] text-white/85">
                {active.line}
              </p>
            </div>
          </div>

          {/* Mobile white logos */}
          {showLogoStrip ? (
            <div>
              <div className="grid grid-cols-4 gap-2">
                {hasLogos
                  ? active.logos.slice(0, 4).map((logo) => (
                      <div
                        key={logo.name}
                        className="flex h-[44px] items-center justify-center rounded-[10px] border border-[#E1E4DF] bg-white px-2"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={logo.src}
                          alt={`${logo.name} logo`}
                          className="max-h-6 w-auto opacity-80"
                        />
                      </div>
                    ))
                  : Array.from({ length: 4 }).map((_, i) => (
                      <div
                        key={i}
                        className="flex h-[44px] items-center justify-center rounded-[10px] border border-[#E1E4DF] bg-white text-[10px] font-medium text-[#7A8899]"
                      >
                        Client logo
                      </div>
                    ))}
              </div>
              <p className="mt-1.5 text-[11px] text-[#5A6B80]">
                Client logos for {active.name.toLowerCase()} shown with permission
              </p>
            </div>
          ) : null}

          {/* Mobile dark compact board */}
          <div
            data-tb="board"
            className="overflow-hidden rounded-[18px] border border-[#0B1626]/20 bg-[#070D18] shadow-[0_18px_40px_rgba(11,22,38,0.16)]"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3 text-[11px] font-semibold tracking-[0.12em]">
              <span className="text-white">GROUNDS BOARD</span>
              <span className="font-mono text-[12px] font-bold text-[#FFCC0D] tabular-nums">
                {localTime}
              </span>
            </div>
            <div
              role="listbox"
              aria-label="Sectors GoPlay builds for"
              className="flex flex-col gap-1 p-2.5"
            >
              {sectors.map((sector, idx) => {
                const isActive = idx === activeIdx;
                const groundsLabel = formatGrounds(sector.grounds, isDev);
                return (
                  <button
                    key={sector.slug}
                    ref={(el) => {
                      mobileRowRefs.current[idx] = el;
                    }}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => selectSector(idx, true)}
                    onKeyDown={(e) => handleKeyDown(e, idx, mobileRowRefs)}
                    className={cn(
                      "flex w-full items-start gap-2.5 rounded-[12px] px-3 py-2.5 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCC0D]",
                      isActive ? "bg-[#FFCC0D]" : "hover:bg-white/[0.04]",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-2 h-2 w-2 shrink-0 rounded-full",
                        isActive
                          ? "flap-lamp-blink bg-[#0B1626]"
                          : "bg-[#22C55E]",
                      )}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="overflow-x-auto">
                        <SplitFlap
                          text={sector.name}
                          width={18}
                          size="mobile"
                          tone={isActive ? "activeRow" : "board"}
                          trigger={boardTrigger}
                          rowDelay={idx * 4}
                        />
                      </div>
                      <p
                        className={cn(
                          "mt-1 text-[11.5px] font-medium",
                          isActive ? "text-[#142438]" : "text-[#8FA5BE]",
                        )}
                      >
                        {toTitleCase(sector.build)} · {groundsLabel} grounds
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ===== BOTTOM QUOTE CARD (white) + CTA ===== */}
        <div
          data-tb="bottom"
          className={cn(
            "mt-7 grid gap-5 lg:items-center",
            showQuoteCard ? "lg:grid-cols-[minmax(0,1fr)_270px] lg:gap-8" : "",
          )}
        >
          {showQuoteCard ? (
            <figure className="rounded-[18px] border border-[#E6E9E4] bg-white px-5 py-5 shadow-[0_14px_34px_rgba(11,22,38,0.06)] sm:px-7">
              <span
                aria-hidden="true"
                className="block font-serif text-[30px] leading-none text-[#FFCC0D]"
              >
                &ldquo;
              </span>
              <blockquote className="mt-1 text-[16px] font-semibold leading-[1.45] text-[#142438] sm:text-[18px]">
                {sectorQuote
                  ? sectorQuote.text
                  : "[One real line from a client about their ground, shared with permission.]"}
              </blockquote>
              <figcaption className="mt-4 flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EEF3FF] text-[13px] font-semibold text-[#0033B8]"
                >
                  {sectorQuote ? sectorQuote.name.charAt(0).toUpperCase() : "?"}
                </span>
                <div className="text-[13px] leading-[1.35]">
                  <p className="font-semibold text-[#142438]">
                    {sectorQuote ? sectorQuote.name : "[Name]"}
                  </p>
                  <p className="text-[#5A6B80]">
                    {sectorQuote
                      ? `${sectorQuote.designation} · ${sectorQuote.org}, ${sectorQuote.city}`
                      : "[Designation] · [Organisation], [City]"}
                  </p>
                </div>
              </figcaption>
            </figure>
          ) : null}

          <div
            className={cn(
              "flex flex-col",
              showQuoteCard ? "lg:items-start" : "lg:flex-row lg:items-center lg:gap-5",
            )}
          >
            <Link
              href={`/projects?sector=${active.slug}`}
              className="inline-flex h-[48px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#FFCC0D] px-6 text-[14.5px] font-semibold text-[#142438] shadow-[0_8px_22px_rgba(255,204,13,0.28)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#FFD633] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0033B8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3F4F1] lg:w-auto"
            >
              <span>{trustedMeta.ctaLabel}</span>
              <LuArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <p className="mt-2.5 text-[11.5px] leading-[1.45] text-[#5A6B80] lg:mt-2.5">
              {trustedMeta.permissionNote}
              {isDev ? (
                <span className="md:hidden"> XX = to be confirmed.</span>
              ) : null}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
