"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { FaWhatsapp } from "react-icons/fa6";
import {
  LuArrowRight,
  LuCheck,
  LuChevronLeft,
  LuChevronRight,
  LuPause,
  LuPlay,
} from "react-icons/lu";

import {
  getMotionMode,
  subscribeMotionMode,
  type MotionMode,
} from "@/components/motion/motion-capabilities";
import { siteContact } from "@/config/site";
import {
  ctaCopy,
  ctaHiddenRoutes,
  ctaSlides,
  stripItems,
  type QuickSize,
  type SlideKey,
} from "@/content/cta-slides";
import { gsap } from "@/lib/gsap";
import { useReveal } from "@/lib/motion/use-reveal";
import { cn } from "@/lib/utils";

import { ThumbStrip } from "./thumb-strip";

type GlobalCtaProps = {
  startAt?: SlideKey;
  hide?: boolean;
  /** When rendered directly as Home Section 15 (bypasses layout "/" guard). */
  isHomeSection?: boolean;
  /** When rendered directly inside AboutMotionShell as About Section 09. */
  isAboutSection?: boolean;
};

function subscribeMode(onStoreChange: () => void): () => void {
  return subscribeMotionMode(() => onStoreChange());
}

function shouldHideRoute(pathname: string): boolean {
  if (pathname === "/") return true;
  return ctaHiddenRoutes.some(
    (route) =>
      route !== "/" && (pathname === route || pathname.startsWith(`${route}/`)),
  );
}

function formatSqft(length: number, width: number): string {
  const sqft = Math.round(length * width * 10.7639);
  return `≈ ${sqft.toLocaleString("en-IN")} sq ft`;
}

function buildQuoteHref(key: SlideKey, selectedSize: QuickSize | null): string {
  if (selectedSize?.length && selectedSize?.width) {
    return `/quote?sport=${key}&length=${selectedSize.length}&width=${selectedSize.width}`;
  }
  if (selectedSize?.sizeParam) {
    return `/quote?sport=${key}&size=${encodeURIComponent(selectedSize.sizeParam)}`;
  }
  return `/quote?sport=${key}`;
}

/** Faint court line geometry in the bottom-right corner of the card. */
function CourtOutline({ color }: { color: string }) {
  return (
    <svg
      viewBox="0 0 360 220"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-2 -right-2 h-[180px] w-[300px] lg:h-[210px] lg:w-[340px]"
      style={{ color, opacity: 0.18 }}
    >
      <rect
        x="16"
        y="16"
        width="328"
        height="188"
        rx="4"
        stroke="currentColor"
        strokeWidth="2"
      />
      <line
        x1="180"
        y1="16"
        x2="180"
        y2="204"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="180" cy="110" r="34" stroke="currentColor" strokeWidth="2" />
      <rect
        x="16"
        y="62"
        width="54"
        height="96"
        stroke="currentColor"
        strokeWidth="2"
      />
      <rect
        x="290"
        y="62"
        width="54"
        height="96"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

export function GlobalCta({
  startAt,
  hide = false,
  isHomeSection = false,
  isAboutSection = false,
}: GlobalCtaProps) {
  const pathname = usePathname() ?? "";
  if (hide || (!isHomeSection && !isAboutSection && shouldHideRoute(pathname))) {
    return null;
  }

  return (
    <GlobalCtaInner
      startAt={startAt}
      isHomeSection={isHomeSection}
      isAboutSection={isAboutSection}
    />
  );
}

function GlobalCtaInner({
  startAt,
  isHomeSection,
  isAboutSection,
}: {
  startAt?: SlideKey;
  isHomeSection: boolean;
  isAboutSection: boolean;
}) {
  const isDev = process.env.NODE_ENV !== "production";
  const mode = useSyncExternalStore<MotionMode>(
    subscribeMode,
    getMotionMode,
    () => "reduced",
  );
  const initialIdx = Math.max(
    0,
    startAt ? ctaSlides.findIndex((s) => s.key === startAt) : 0,
  );

  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const pointerStartX = useRef<number | null>(null);

  const [activeIdx, setActiveIdx] = useState(initialIdx);
  const [sizeIdx, setSizeIdx] = useState(0);
  const [engaged, setEngaged] = useState(false); // stops auto-advance after picking a quick size
  const [switchCount, setSwitchCount] = useState(0);
  const [inView, setInView] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [cardHovered, setCardHovered] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [announce, setAnnounce] = useState("");

  const slide = ctaSlides[activeIdx] ?? ctaSlides[0];
  const selectedSize =
    slide.quickSizes.length > 0
      ? slide.quickSizes[sizeIdx] ?? slide.quickSizes[0]
      : null;

  const isReduced = mode === "reduced";
  const isFull = mode === "full";
  const autoPaused =
    engaged || userPaused || cardHovered || !inView || !tabVisible || isReduced;

  const waDigits = siteContact.whatsapp.replace(/\D/g, "");
  const waHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
        `Hi GoPlay Infra, I'd like to discuss a ${slide.ghost.toLowerCase()} ground project${
          selectedSize ? ` (${selectedSize.label})` : ""
        }.`,
      )}`
    : null;

  const telDigits = siteContact.phone.replace(/[^\d+]/g, "");
  const telHref = telDigits ? `tel:${telDigits}` : null;

  const quoteHref = buildQuoteHref(slide.key, selectedSize);

  const sizePrimary = selectedSize
    ? selectedSize.length && selectedSize.width
      ? `${selectedSize.length} × ${selectedSize.width} m`
      : selectedSize.display ?? slide.size
    : slide.size;

  const sizeSecondary = selectedSize
    ? selectedSize.length && selectedSize.width
      ? formatSqft(selectedSize.length, selectedSize.width)
      : "Measured on site"
    : "Standard size";

  const counterLabel = `${String(activeIdx + 1).padStart(2, "0")} / ${String(
    ctaSlides.length,
  ).padStart(2, "0")}`;

  const desktopGhostSize = Math.min(
    144,
    Math.round(940 / Math.max(4, slide.ghost.length)),
  );
  const mobileGhostSize = Math.min(
    78,
    Math.round(440 / Math.max(4, slide.ghost.length)),
  );

  // Intersection observer to pause auto-advance & strip marquee off-screen.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.12 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Visibility observer so hidden tabs don't advance slides.
  useEffect(() => {
    const onVisibility = () =>
      setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Auto-advance every 6s when active and not paused / not engaged with quick sizes.
  useEffect(() => {
    if (autoPaused) return;
    const id = window.setInterval(() => {
      const next = (activeIdx + 1) % ctaSlides.length;
      setActiveIdx(next);
      setSizeIdx(0);
      setSwitchCount((c) => c + 1);
    }, 6000);
    return () => window.clearInterval(id);
  }, [autoPaused, activeIdx]);

  const goTo = (nextIdx: number, fromUser: boolean) => {
    const normalized = (nextIdx + ctaSlides.length) % ctaSlides.length;
    if (normalized === activeIdx) return;
    setActiveIdx(normalized);
    setSizeIdx(0);
    setSwitchCount((c) => c + 1);
    if (fromUser) {
      setAnnounce(
        `${ctaSlides[normalized].eyebrow}, ${normalized + 1} of ${ctaSlides.length}`,
      );
    }
  };

  const selectByKey = (key: SlideKey) => {
    const idx = ctaSlides.findIndex((s) => s.key === key);
    if (idx >= 0) goTo(idx, true);
  };

  const selectQuickSize = (idx: number) => {
    setSizeIdx(idx);
    setEngaged(true);
    const chosen = slide.quickSizes[idx];
    if (chosen) {
      setAnnounce(`Selected ${chosen.label}`);
    }
  };

  // Pointer parallax (Full mode only; mutates CSS vars directly for 60fps).
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isFull || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    cardRef.current.style.setProperty("--cta-px", nx.toFixed(3));
    cardRef.current.style.setProperty("--cta-py", ny.toFixed(3));
  };

  const resetParallax = () => {
    if (!cardRef.current) return;
    cardRef.current.style.setProperty("--cta-px", "0");
    cardRef.current.style.setProperty("--cta-py", "0");
  };

  // Touch swipe prev/next on card.
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") return;
    pointerStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const delta = e.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (Math.abs(delta) >= 48) {
      goTo(delta < 0 ? activeIdx + 1 : activeIdx - 1, true);
    }
  };

  // Subtle player lift parallax on scroll (Full mode only, inside own effect so hydration never races Suspense).
  useEffect(() => {
    if (!isFull || !sectionRef.current) return;
    const sectionEl = sectionRef.current;
    const desktopPlayer = sectionEl.querySelector<HTMLElement>(
      '[data-cta="player-desktop"]',
    );
    if (!desktopPlayer) return;

    const tween = gsap.fromTo(
      desktopPlayer,
      { y: 36 },
      {
        y: 0,
        ease: "none",
        scrollTrigger: {
          trigger: sectionEl,
          start: "top 88%",
          end: "top 30%",
          scrub: 0.6,
        },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [isFull]);

  useReveal(sectionRef, {
    start: "top 68%",
    build: (tl, q) => {
      const card = q('[data-cta="card"]');
      const player = q('[data-cta="player"]');
      const copy = q('[data-cta="copy"]');
      const note = q('[data-cta="note"]');
      const strip = q('[data-cta="strip"]');

      if (card.length) {
        tl.fromTo(
          card,
          { opacity: 0, y: 28 },
          { opacity: 1, y: 0, duration: 0.65, ease: "power3.out" },
          0.1,
        );
      }
      if (player.length) {
        tl.fromTo(
          player,
          { opacity: 0, y: 40, scale: 0.95 },
          { opacity: 1, y: 0, scale: 1, duration: 0.75, ease: "power3.out" },
          0.22,
        );
      }
      if (copy.length) {
        tl.fromTo(
          copy,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.08 },
          0.18,
        );
      }
      if (note.length) {
        tl.fromTo(
          note,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" },
          0.46,
        );
      }
      if (strip.length) {
        tl.fromTo(
          strip,
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" },
          0.52,
        );
      }
    },
  });

  // Position offsets for the 3 floating product chips around the player arch.
  const desktopChipPositions = [
    "left-[10px] top-[128px] xl:left-[34px] xl:top-[136px]",
    "right-[0px] top-[212px] xl:right-[18px] xl:top-[224px]",
    "left-[52px] bottom-[28px] xl:left-[96px] xl:bottom-[30px]",
  ] as const;

  const mobileChipPositions = [
    "left-2 top-[156px]",
    "right-2 top-[102px]",
    "right-3 bottom-2",
  ] as const;

  return (
    <section
      ref={sectionRef}
      id={isHomeSection ? "plan-your-ground" : "next-ground"}
      data-section={isHomeSection ? "13" : isAboutSection ? "09" : "global-cta"}
      data-name="Your ground is next"
      data-theme="light"
      data-minute={isHomeSection ? "84" : undefined}
      data-thread={isAboutSection ? "09" : undefined}
      aria-roledescription="carousel"
      aria-label="Start your sports ground project"
      className="overflow-x-clip bg-[#F3F4F1] pb-10 pt-[72px] sm:pt-[86px] lg:pb-12 lg:pt-[96px]"
    >
      <div aria-live="polite" className="sr-only">
        {announce}
      </div>

      <div className="mx-auto max-w-[1328px] px-5 md:px-10 lg:px-14">
        {/* MAIN TINTED CARD (outer wrapper unclipped so player breaks out above top edge) */}
        <div
          ref={cardRef}
          data-cta="card"
          role="group"
          aria-roledescription="slide"
          aria-label={`${slide.eyebrow.replace("SPORT · ", "").replace("SERVICE · ", "")}, ${activeIdx + 1} of ${ctaSlides.length}`}
          onMouseEnter={() => setCardHovered(true)}
          onMouseLeave={() => {
            setCardHovered(false);
            resetParallax();
          }}
          onFocusCapture={() => setCardHovered(true)}
          onBlurCapture={() => setCardHovered(false)}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          style={
            {
              backgroundColor: slide.bg,
              "--cta-px": "0",
              "--cta-py": "0",
            } as React.CSSProperties
          }
          className="relative grid rounded-[28px] border border-[#0B1626]/[0.06] shadow-[0_24px_60px_rgba(11,22,38,0.08)] transition-colors duration-700 ease-out lg:min-h-[456px] lg:grid-cols-[minmax(0,1fr)_480px] lg:rounded-[34px] xl:h-[476px] xl:grid-cols-[minmax(0,1fr)_590px]"
        >
          {/* Clipped inner backdrop layer: ghost word + faint court outline */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[28px] lg:rounded-[34px]">
            <CourtOutline color={slide.accent} />

            {/* Desktop ghost word */}
            <div
              key={`gw-d-${slide.key}-${switchCount}`}
              aria-hidden="true"
              className={cn(
                "absolute right-[-18px] top-[102px] hidden select-none whitespace-nowrap font-black uppercase leading-none tracking-[-0.04em] lg:block xl:top-[96px]",
                switchCount > 0 && !isReduced
                  ? mode === "full"
                    ? "cta-ghost-in"
                    : "cta-fade-in"
                  : "",
              )}
              style={{
                fontSize: `${desktopGhostSize}px`,
                color: "transparent",
                WebkitTextStroke: `2.5px ${slide.accent}`,
                opacity: 0.34,
                transform: isFull
                  ? "translate3d(calc(var(--cta-px) * -10px), calc(var(--cta-py) * -6px), 0)"
                  : undefined,
                transition: isFull ? "transform 160ms ease-out" : undefined,
              }}
            >
              {slide.ghost}
            </div>

            {/* Mobile ghost word */}
            <div
              key={`gw-m-${slide.key}-${switchCount}`}
              aria-hidden="true"
              className={cn(
                "absolute right-[-8px] top-[108px] select-none whitespace-nowrap font-black uppercase leading-none tracking-[-0.04em] lg:hidden",
                switchCount > 0 && !isReduced ? "cta-fade-in" : "",
              )}
              style={{
                fontSize: `${mobileGhostSize}px`,
                color: "transparent",
                WebkitTextStroke: `2px ${slide.accent}`,
                opacity: 0.34,
              }}
            >
              {slide.ghost}
            </div>
          </div>

          {/* ===== MOBILE VISUAL AREA (first on <1024px) ===== */}
          <div className="relative flex min-h-[296px] items-center justify-center px-4 pb-6 lg:hidden">
            {/* Arch frame / player cut-out breaking 40px above card */}
            <div
              data-cta="player"
              key={`pm-${slide.key}-${switchCount}`}
              className={cn(
                "relative -mt-[40px] h-[290px] w-[212px]",
                switchCount > 0 && !isReduced ? "cta-player-in" : "",
              )}
            >
              {slide.player ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={slide.player}
                  alt={slide.photoAlt}
                  className="h-full w-full object-contain object-bottom drop-shadow-[0_26px_34px_rgba(20,36,56,0.34)]"
                />
              ) : (
                <div className="relative h-full w-full overflow-hidden rounded-b-[26px] rounded-t-[160px] border-[7px] border-white bg-[#D8E1EB] shadow-[0_20px_40px_rgba(11,22,38,0.16)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={slide.photo}
                    alt={slide.photoAlt}
                    className="h-full w-full object-cover"
                    style={{ objectPosition: slide.photoPos }}
                  />
                  {isDev ? (
                    <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#142438]/75 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-xs">
                      {ctaCopy.placeholderTag}
                    </span>
                  ) : null}
                </div>
              )}
            </div>

            {/* Mobile SIZE chip */}
            <div
              key={`szm-${slide.key}-${sizeIdx}-${switchCount}`}
              className={cn(
                "absolute left-3 top-6 z-20 max-w-[164px] rounded-[14px] bg-[#142438] px-3 py-2 text-white shadow-[0_12px_26px_rgba(11,22,38,0.22)]",
                switchCount > 0 && !isReduced ? "cta-chip-pop" : "",
              )}
            >
              <span className="block text-[9px] font-bold uppercase tracking-[0.14em] text-white/65">
                SIZE
              </span>
              <span className="block text-[12.5px] font-bold leading-snug">
                {sizePrimary}
              </span>
              <span className="block text-[10.5px] font-semibold text-[#FFCC0D]">
                {sizeSecondary}
              </span>
            </div>

            {/* Mobile floating product chips */}
            <ul
              aria-label={`Includes: ${slide.chips.join(", ")}`}
              className="pointer-events-none"
            >
              {slide.chips.map((chip, idx) => (
                <li
                  key={`${slide.key}-mc-${chip}`}
                  className={cn(
                    "absolute z-20 inline-flex items-center gap-1.5 rounded-full bg-white py-1.5 pl-1.5 pr-3 text-[11.5px] font-semibold text-[#142438] shadow-[0_10px_24px_rgba(11,22,38,0.12)]",
                    mobileChipPositions[idx],
                    switchCount > 0 && !isReduced ? "cta-chip-pop" : "",
                  )}
                  style={{ animationDelay: `${0.18 + idx * 0.1}s` }}
                >
                  <span
                    aria-hidden="true"
                    className="inline-flex h-5 w-5 items-center justify-center rounded-full text-white"
                    style={{ backgroundColor: slide.accent }}
                  >
                    <LuCheck className="h-3 w-3" />
                  </span>
                  <span className="whitespace-nowrap">{chip}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* ===== COPY COLUMN (left on desktop) ===== */}
          <div className="relative z-10 flex flex-col justify-between px-6 pb-7 pt-2 sm:px-8 sm:pb-8 lg:px-[44px] lg:py-[36px] xl:px-[52px] xl:py-[40px]">
            <div>
              {/* Eyebrow pill */}
              <div
                data-cta="copy"
                key={`eb-${slide.key}-${switchCount}`}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#142438] shadow-[0_4px_14px_rgba(11,22,38,0.06)]",
                  switchCount > 0 && !isReduced ? "cta-fade-in" : "",
                )}
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full transition-colors duration-500"
                  style={{ backgroundColor: slide.accent }}
                />
                <span>{slide.eyebrow}</span>
              </div>

              {/* H2 */}
              <h2
                data-cta="copy"
                className="mt-4 text-[34px] font-bold leading-[1.06] tracking-[-0.03em] text-[#142438] sm:text-[42px] lg:mt-4 lg:text-[46px] xl:text-[50px]"
              >
                <span className="block">Your ground</span>
                <span className="block">
                  is{" "}
                  <span className="relative isolate inline-block">
                    <span className="relative z-10">next.</span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-x-0 bottom-1 z-0 h-[7px] rounded-full bg-[#FFCC0D] lg:bottom-1.5 lg:h-[8px]",
                        !isReduced ? "cta-underline-in" : "",
                      )}
                    />
                  </span>
                </span>
              </h2>

              {/* Supporting sentence */}
              <p
                data-cta="copy"
                key={`ln-${slide.key}-${switchCount}`}
                className={cn(
                  "mt-3 max-w-[430px] text-[15px] leading-[1.52] text-[#4A5B73] sm:text-[16px]",
                  switchCount > 0 && !isReduced ? "cta-fade-in" : "",
                )}
              >
                {slide.line}
              </p>

              {/* Quick size chips (from retired Home 15 planner) */}
              <div data-cta="copy" className="mt-4">
                {slide.quickSizes.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="mr-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#5A6B80]">
                      {ctaCopy.quickSizeLabel}
                    </span>
                    {slide.quickSizes.map((preset, idx) => {
                      const isSelected = idx === sizeIdx;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => selectQuickSize(idx)}
                          className={cn(
                            "inline-flex h-[34px] items-center rounded-full px-3.5 text-[12.5px] font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0033B8] focus-visible:ring-offset-1",
                            isSelected
                              ? "bg-[#142438] text-white shadow-[0_6px_14px_rgba(20,36,56,0.18)]"
                              : "bg-white text-[#142438] shadow-[0_2px_8px_rgba(11,22,38,0.06)] hover:bg-white/90",
                          )}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-[13px] font-semibold text-[#142438]">
                    {ctaCopy.careLine}
                  </p>
                )}
              </div>

              {/* CTA buttons */}
              <div
                data-cta="copy"
                className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center"
              >
                <Link
                  href={quoteHref}
                  className="inline-flex h-[48px] w-full items-center justify-center gap-2.5 rounded-full bg-[#142438] pl-6 pr-2 text-[14.5px] font-semibold text-white shadow-[0_12px_26px_rgba(20,36,56,0.2)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#1C314D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0033B8] focus-visible:ring-offset-2 sm:w-auto"
                >
                  <span>{ctaCopy.primaryCta}</span>
                  <span
                    aria-hidden="true"
                    data-thread-anchor={isAboutSection ? "09" : undefined}
                    className="relative inline-flex h-[30px] w-[30px] items-center justify-center rounded-full bg-[#FFCC0D] text-[#142438]"
                  >
                    {isHomeSection ? (
                      <span
                        data-ball-stop="cta"
                        data-ball-size="30"
                        data-ball-kind="yellow"
                        data-ball-mode="park"
                        className="pointer-events-none absolute inset-0"
                      />
                    ) : null}
                    <LuArrowRight className="relative z-10 h-4 w-4" />
                  </span>
                </Link>

                {waHref ? (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-[48px] w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-[#1B9800] bg-white px-5 text-[14.5px] font-semibold text-[#1B9800] transition-colors duration-200 hover:bg-[#1B9800]/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B9800] focus-visible:ring-offset-2 sm:w-auto"
                  >
                    <FaWhatsapp className="h-4 w-4" aria-hidden="true" />
                    <span>{ctaCopy.whatsappCta}</span>
                  </a>
                ) : null}
              </div>

              {/* Cost guide + Call us links */}
              <div
                data-cta="copy"
                className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] font-semibold"
              >
                <Link
                  href={ctaCopy.costHref}
                  className="inline-flex items-center gap-1 text-[#0033B8] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0033B8]"
                >
                  <span>{ctaCopy.costLink}</span>
                  <LuArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                {telHref ? (
                  <a
                    href={telHref}
                    className="text-[#4A5B73] hover:text-[#142438] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0033B8]"
                  >
                    {ctaCopy.callLink}
                  </a>
                ) : null}
              </div>
            </div>

            {/* Bottom bar: counter/progress + pause + prev/next arrows */}
            <div
              data-cta="copy"
              className="mt-5 flex items-center justify-between gap-3 sm:justify-start sm:gap-5 lg:mt-6"
            >
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[13px] font-bold text-[#142438] tabular-nums">
                  {counterLabel}
                </span>
                <div className="h-[3.5px] w-[88px] overflow-hidden rounded-full bg-[#142438]/12 sm:w-[116px]">
                  <div
                    key={`pb-${slide.key}-${switchCount}-${engaged ? "stop" : "run"}`}
                    className={cn(
                      "h-full w-full origin-left rounded-full",
                      !isReduced && !engaged ? "cta-progress-bar" : "",
                    )}
                    style={{
                      backgroundColor: slide.accent,
                      animationPlayState: autoPaused ? "paused" : "running",
                      transform: engaged ? "scaleX(1)" : undefined,
                    }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!isReduced && !engaged ? (
                  <button
                    type="button"
                    onClick={() => setUserPaused((p) => !p)}
                    aria-pressed={userPaused}
                    aria-label={userPaused ? "Play slides" : "Pause slides"}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/85 text-[#142438] shadow-[0_6px_16px_rgba(11,22,38,0.08)] transition-transform hover:-translate-y-0.5 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0033B8]"
                  >
                    {userPaused ? (
                      <LuPlay className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <LuPause className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                ) : null}

                <button
                  type="button"
                  aria-label="Previous sport"
                  onClick={() => goTo(activeIdx - 1, true)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#142438] shadow-[0_8px_20px_rgba(11,22,38,0.09)] transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0033B8] lg:h-11 lg:w-11"
                >
                  <LuChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Next sport"
                  onClick={() => goTo(activeIdx + 1, true)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#142438] shadow-[0_8px_20px_rgba(11,22,38,0.09)] transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0033B8] lg:h-11 lg:w-11"
                >
                  <LuChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* ===== DESKTOP VISUAL COLUMN (right side, breaks out -56px top) ===== */}
          <div className="relative z-10 hidden lg:block">
            {/* Player / arch frame breaking above top edge */}
            <div
              data-cta="player-desktop"
              data-handoff={isAboutSection ? "08-09:in" : undefined}
              className="absolute left-1/2 top-[-56px] h-[412px] w-[278px] -translate-x-1/2 xl:h-[438px] xl:w-[296px]"
            >
              <div
                data-cta="player"
                key={`pd-${slide.key}-${switchCount}`}
                className={cn(
                  "h-full w-full",
                  switchCount > 0 && !isReduced ? "cta-player-in" : "",
                )}
              >
                <div
                  className="h-full w-full"
                  style={{
                    transform: isFull
                      ? "translate3d(calc(var(--cta-px) * 6px), calc(var(--cta-py) * 4px), 0)"
                      : undefined,
                    transition: isFull ? "transform 160ms ease-out" : undefined,
                  }}
                >
                  {slide.player ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={slide.player}
                      alt={slide.photoAlt}
                      className="h-full w-full object-contain object-bottom drop-shadow-[0_30px_40px_rgba(20,36,56,0.35)]"
                    />
                  ) : (
                    <div className="relative h-full w-full overflow-hidden rounded-b-[28px] rounded-t-[220px] border-[8px] border-white bg-[#D8E1EB] shadow-[0_26px_54px_rgba(11,22,38,0.16)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={slide.photo}
                        alt={slide.photoAlt}
                        className="h-full w-full object-cover"
                        style={{ objectPosition: slide.photoPos }}
                      />
                      {isDev ? (
                        <span className="absolute bottom-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#142438]/75 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
                          {ctaCopy.placeholderTag}
                        </span>
                      ) : null}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* SIZE chip top-right of player */}
            <div
              key={`szd-${slide.key}-${sizeIdx}-${switchCount}`}
              className={cn(
                "absolute right-[12px] top-[44px] z-20 max-w-[196px] rounded-[16px] bg-[#142438] px-4 py-2.5 text-white shadow-[0_14px_30px_rgba(11,22,38,0.22)] xl:right-[28px] xl:top-[50px]",
                switchCount > 0 && !isReduced ? "cta-chip-pop" : "",
              )}
              style={{
                animationDelay: "0.38s",
                transform: isFull
                  ? "translate3d(calc(var(--cta-px) * 12px), calc(var(--cta-py) * 8px), 0)"
                  : undefined,
                transition: isFull ? "transform 160ms ease-out" : undefined,
              }}
            >
              <span className="block text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/65">
                SIZE
              </span>
              <span className="block text-[14.5px] font-bold leading-snug">
                {sizePrimary}
              </span>
              <span className="mt-0.5 block text-[11.5px] font-semibold text-[#FFCC0D]">
                {sizeSecondary}
              </span>
            </div>

            {/* 3 floating product chips */}
            <ul
              aria-label={`Includes: ${slide.chips.join(", ")}`}
              className="pointer-events-none"
            >
              {slide.chips.map((chip, idx) => (
                <li
                  key={`${slide.key}-dc-${chip}`}
                  className={cn(
                    "absolute z-20",
                    desktopChipPositions[idx],
                    switchCount > 0 && !isReduced ? "cta-chip-pop" : "",
                  )}
                  style={{
                    animationDelay: `${0.2 + idx * 0.12}s`,
                  }}
                >
                  <div
                    style={{
                      transform: isFull
                        ? "translate3d(calc(var(--cta-px) * 12px), calc(var(--cta-py) * 8px), 0)"
                        : undefined,
                      transition: isFull
                        ? "transform 160ms ease-out"
                        : undefined,
                    }}
                  >
                    <div
                      className={cn(
                        "inline-flex items-center gap-2 rounded-full bg-white py-2 pl-2 pr-4 text-[13px] font-semibold text-[#142438] shadow-[0_12px_28px_rgba(11,22,38,0.12)]",
                        isFull && inView && !userPaused ? "cta-chip-bob" : "",
                      )}
                      style={{
                        animationDelay: `${idx * 0.8}s`,
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className="inline-flex h-6 w-6 items-center justify-center rounded-full text-white"
                        style={{ backgroundColor: slide.accent }}
                      >
                        <LuCheck className="h-3.5 w-3.5" />
                      </span>
                      <span className="whitespace-nowrap">{chip}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Honest price note under the card */}
        <p
          data-cta="note"
          className="mt-4 text-center text-[12.5px] leading-[1.5] text-[#6B7A8F]"
        >
          {ctaCopy.priceNote}
        </p>

        {/* Bottom seamless thumbnail marquee strip */}
        <ThumbStrip
          items={stripItems}
          activeKey={slide.key}
          activeAccent={slide.accent}
          eyebrow={ctaCopy.stripEyebrow}
          hint={ctaCopy.stripHint}
          paused={userPaused}
          inView={inView}
          reduced={isReduced}
          onSelectSlide={selectByKey}
        />
      </div>
    </section>
  );
}
