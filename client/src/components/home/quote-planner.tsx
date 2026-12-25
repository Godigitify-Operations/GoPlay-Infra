"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  LuArrowRight,
  LuCircleDot,
  LuDribbble,
  LuMinus,
  LuPhone,
  LuPlus,
  LuTarget,
  LuTrophy,
  LuX,
} from "react-icons/lu";

import { CourtSizer } from "@/components/shared/court-sizer";
import {
  getGroundSizeClass,
  plannerMeta,
  plannerSports,
  type PlannerSportId,
} from "@/content/home";
import { gsap, MOTION } from "@/lib/gsap";
import { add, defaultReveal } from "@/lib/motion/reveal-presets";
import { useReveal } from "@/lib/motion/use-reveal";
import { cn } from "@/lib/utils";

const LENGTH_MIN = 6;
const LENGTH_MAX = 110;
const WIDTH_MIN = 4;
const WIDTH_MAX = 75;

const inrNum = new Intl.NumberFormat("en-IN");

function SportChipIcon({ id, className }: { id: PlannerSportId; className?: string }) {
  switch (id) {
    case "football":
      return <LuCircleDot className={className} aria-hidden="true" />;
    case "box-cricket":
      return <LuTrophy className={className} aria-hidden="true" />;
    case "basketball":
      return <LuDribbble className={className} aria-hidden="true" />;
    case "tennis":
      return <LuTarget className={className} aria-hidden="true" />;
    case "pickleball":
      return <LuTarget className={className} aria-hidden="true" />;
    case "playground":
      return <LuCircleDot className={className} aria-hidden="true" />;
  }
}

const nightPitchBg = {
  backgroundColor: "#0B1626",
  backgroundImage:
    "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
  backgroundSize: "48px 48px",
} as const;

export function QuotePlanner() {
  const sectionRef = useRef<HTMLElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const faqDialogRef = useRef<HTMLDialogElement>(null);
  const sqftDisplayRef = useRef<HTMLSpanElement>(null);
  const sqftTweenVal = useRef({ val: 8611 });

  const [sportId, setSportId] = useState<PlannerSportId>("football");
  const [length, setLength] = useState<number>(40);
  const [width, setWidth] = useState<number>(20);
  const [faqOpen, setFaqOpen] = useState(false);

  const sport = plannerSports.find((s) => s.id === sportId) ?? plannerSports[0];
  const m2 = length * width;
  const sqft = Math.round(m2 * 10.7639);
  const sizeClass = getGroundSizeClass(m2);
  const quoteHref = `/quote?sport=${sport.id}&length=${length}&width=${width}`;

  const rawSalesPhone = process.env.NEXT_PUBLIC_SALES_PHONE?.trim() ?? "";
  const telHref = rawSalesPhone
    ? `tel:${rawSalesPhone.replace(/[^\d+]/g, "")}`
    : "/contact";

  // Animate area counter subtly when size changes
  useEffect(() => {
    const el = sqftDisplayRef.current;
    if (!el) return;
    if (window.matchMedia(MOTION.reducedQuery).matches) {
      el.textContent = inrNum.format(sqft);
      sqftTweenVal.current.val = sqft;
      return;
    }

    const tween = gsap.to(sqftTweenVal.current, {
      val: sqft,
      duration: 0.4,
      ease: "power2.out",
      onUpdate: () => {
        if (sqftDisplayRef.current) {
          sqftDisplayRef.current.textContent = inrNum.format(
            Math.round(sqftTweenVal.current.val),
          );
        }
      },
    });
    return () => {
      tween.kill();
    };
  }, [sqft]);

  // Control FAQ dialog
  useEffect(() => {
    const dialog = faqDialogRef.current;
    if (!dialog) return;
    if (faqOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [faqOpen]);

  // Section entrance reveal (first view only)
  useReveal(sectionRef, {
    build: (tl, q, ctx) => {
      defaultReveal(tl, q, ctx);
      add(
        tl,
        q('[data-qp="panel"]'),
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.65, stagger: 0.08, ease: "power3.out" },
        0.3,
      );
      add(
        tl,
        q('[data-qp="court"]'),
        { opacity: 0, scale: 0.92 },
        { opacity: 1, scale: 1, duration: 0.85, ease: "power3.out" },
        0.35,
      );
    },
  });

  const handleSelectSport = (nextId: PlannerSportId) => {
    const nextSport = plannerSports.find((s) => s.id === nextId);
    if (!nextSport) return;
    setSportId(nextId);
    const firstPreset = nextSport.presets[0];
    setLength(firstPreset[1]);
    setWidth(firstPreset[2]);
  };

  const handleMagneticMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const el = ctaRef.current;
    if (!el) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia(MOTION.reducedQuery).matches) return;

    const r = el.getBoundingClientRect();
    const dx = ((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * 8;
    const dy = ((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * 8;
    gsap.to(el, {
      x: gsap.utils.clamp(-8, 8, dx),
      y: gsap.utils.clamp(-8, 8, dy),
      duration: 0.28,
      ease: "power2.out",
    });
  };

  const handleMagneticLeave = () => {
    const el = ctaRef.current;
    if (!el) return;
    gsap.to(el, { x: 0, y: 0, duration: 0.4, ease: "power3.out" });
  };

  return (
    <section
      ref={sectionRef}
      data-section="15"
      data-name="Plan your ground"
      data-theme="dark"
      data-minute="82"
      data-reveal-section
      id="plan-your-ground"
      aria-labelledby="quote-planner-heading"
      className="relative overflow-x-clip text-white"
      style={nightPitchBg}
    >
      {/* Dynamic soft floodlight glow tinted by active sport */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[540px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-28 blur-3xl transition-colors duration-700"
        style={{
          background: `radial-gradient(circle, ${sport.fill} 0%, transparent 68%)`,
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1328px] px-5 py-10 md:px-10 md:py-11 lg:px-14 lg:py-12">
        {/* Centered header */}
        <div className="mx-auto max-w-[660px] text-center">
          <div
            data-reveal="eyebrow"
            className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.06] py-1 pr-3.5 pl-1.5 text-[12px] font-semibold text-white/90"
          >
            <span className="inline-flex size-5.5 items-center justify-center rounded-full bg-[#FFCC0D] text-[10.5px] font-extrabold text-[#142438]">
              {plannerMeta.number}
            </span>
            <span>{plannerMeta.eyebrow}</span>
          </div>

          <h2
            id="quote-planner-heading"
            data-reveal="heading"
            className="mt-4 text-[36px] leading-[1.03] font-extrabold tracking-[-0.04em] text-white sm:text-[46px] lg:text-[54px]"
          >
            {plannerMeta.line1}
            <br />
            <span className="text-[#FFCC0D]">{plannerMeta.line2}</span>
          </h2>

          <p
            data-reveal="text"
            className="mx-auto mt-3 max-w-[460px] text-[15px] leading-[1.55] text-[#B8C7D6] md:text-[16px]"
          >
            {plannerMeta.sub}
          </p>
        </div>

        {/* Interactive middle stage */}
        <div className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-[205px_1fr_205px] lg:items-center lg:gap-6">
          {/* Sport selector (vertical card desktop / horizontal chips mobile) */}
          <div
            data-qp="panel"
            role="radiogroup"
            aria-label="Choose sport"
            className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] lg:flex-col lg:gap-1.5 lg:overflow-visible lg:rounded-[20px] lg:border lg:border-white/12 lg:bg-white/[0.05] lg:p-3 lg:backdrop-blur-md [&::-webkit-scrollbar]:hidden"
          >
            <p className="mb-1.5 hidden px-2 text-[10.5px] font-bold tracking-[0.12em] text-[#9FB3C8] uppercase lg:block">
              1 · Sport
            </p>
            {plannerSports.map((item) => {
              const active = item.id === sportId;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => handleSelectSport(item.id)}
                  className={cn(
                    "inline-flex shrink-0 cursor-pointer items-center gap-2.5 rounded-[13px] px-3 py-2 text-[13.5px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFCC0D] lg:w-full",
                    active
                      ? "bg-white text-[#142438] shadow-md"
                      : "border border-white/12 bg-white/[0.06] text-white/90 hover:bg-white/[0.12] lg:border-transparent lg:bg-transparent",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-[8px]",
                      active
                        ? "bg-[#FFCC0D] text-[#142438]"
                        : "bg-white/10 text-white/80",
                    )}
                  >
                    <SportChipIcon id={item.id} className="h-4 w-4" />
                  </span>
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>

          {/* Center 3D court sizer */}
          <div data-qp="court" className="relative">
            {/* Mobile Area card floating top-right */}
            <div
              aria-live="polite"
              className="ml-auto mb-2 w-fit rounded-[16px] border border-white/14 bg-white/[0.08] px-4 py-2.5 text-right backdrop-blur-md lg:hidden"
            >
              <p className="text-[10px] font-bold tracking-[0.12em] text-[#9FB3C8] uppercase">
                Area
              </p>
              <p className="text-[22px] leading-tight font-extrabold text-white tabular-nums">
                {inrNum.format(sqft)} sq ft
              </p>
              <p className="text-[11.5px] text-[#C9D6E3]">
                {inrNum.format(m2)} m² · {sizeClass}
              </p>
            </div>

            <CourtSizer
              sportId={sport.id}
              sportName={sport.name}
              length={length}
              width={width}
              fill={sport.fill}
              edge={sport.edge}
              line={sport.line}
            />
          </div>

          {/* Desktop floating Area glass card */}
          <div
            data-qp="panel"
            aria-live="polite"
            className="hidden rounded-[20px] border border-white/14 bg-white/[0.07] px-5 py-4 text-right backdrop-blur-md lg:block"
          >
            <p className="text-[10.5px] font-bold tracking-[0.12em] text-[#9FB3C8] uppercase">
              Area
            </p>
            <p className="mt-1 text-[28px] leading-none font-extrabold text-white tabular-nums">
              <span ref={sqftDisplayRef}>{inrNum.format(sqft)}</span> sq ft
            </p>
            <p className="mt-1.5 text-[13px] text-[#C9D6E3]">
              {inrNum.format(m2)} m² · {sizeClass}
            </p>
          </div>
        </div>

        {/* Bottom control dock */}
        <div
          data-qp="panel"
          className="mt-5 flex flex-col gap-4 rounded-[20px] border border-white/14 bg-white/[0.06] p-4 backdrop-blur-md lg:flex-row lg:items-center lg:justify-between lg:gap-5 lg:px-5 lg:py-3.5"
        >
          {/* Quick sizes */}
          <div>
            <p className="mb-2 text-[10px] font-bold tracking-[0.12em] text-[#9FB3C8] uppercase">
              2 · Quick sizes
            </p>
            <div className="flex flex-wrap gap-1.5">
              {sport.presets.map(([label, pL, pW]) => {
                const active = length === pL && width === pW;
                return (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={active}
                    aria-label={`Set size to ${label}, ${pL} by ${pW} metres`}
                    onClick={() => {
                      setLength(pL);
                      setWidth(pW);
                    }}
                    className={cn(
                      "h-9 cursor-pointer rounded-[10px] border px-3 text-[12.5px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFCC0D]",
                      active
                        ? "border-[#FFCC0D] bg-[#FFCC0D] text-[#142438]"
                        : "border-white/18 bg-transparent text-white/90 hover:border-white/45",
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Length & Width steppers */}
          <div className="grid grid-cols-2 gap-3 lg:flex lg:items-end lg:gap-4">
            <div>
              <p className="mb-2 text-[10px] font-bold tracking-[0.12em] text-[#9FB3C8] uppercase">
                Length
              </p>
              <div className="flex h-9 items-center justify-between gap-2 rounded-[10px] border border-white/18 bg-[#0E1B2B]/60 px-1.5">
                <button
                  type="button"
                  aria-label="Decrease length"
                  onClick={() => setLength((v) => Math.max(LENGTH_MIN, v - 1))}
                  className="flex size-7 cursor-pointer items-center justify-center rounded-md text-white/80 hover:bg-white/10 hover:text-white"
                >
                  <LuMinus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="min-w-[44px] text-center text-[13.5px] font-bold text-white tabular-nums">
                  {length} m
                </span>
                <button
                  type="button"
                  aria-label="Increase length"
                  onClick={() => setLength((v) => Math.min(LENGTH_MAX, v + 1))}
                  className="flex size-7 cursor-pointer items-center justify-center rounded-md text-white/80 hover:bg-white/10 hover:text-white"
                >
                  <LuPlus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div>
              <p className="mb-2 text-[10px] font-bold tracking-[0.12em] text-[#9FB3C8] uppercase">
                Width
              </p>
              <div className="flex h-9 items-center justify-between gap-2 rounded-[10px] border border-white/18 bg-[#0E1B2B]/60 px-1.5">
                <button
                  type="button"
                  aria-label="Decrease width"
                  onClick={() => setWidth((v) => Math.max(WIDTH_MIN, v - 1))}
                  className="flex size-7 cursor-pointer items-center justify-center rounded-md text-white/80 hover:bg-white/10 hover:text-white"
                >
                  <LuMinus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="min-w-[44px] text-center text-[13.5px] font-bold text-white tabular-nums">
                  {width} m
                </span>
                <button
                  type="button"
                  aria-label="Increase width"
                  onClick={() => setWidth((v) => Math.min(WIDTH_MAX, v + 1))}
                  className="flex size-7 cursor-pointer items-center justify-center rounded-md text-white/80 hover:bg-white/10 hover:text-white"
                >
                  <LuPlus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <span
            aria-hidden="true"
            className="hidden h-12 w-[1px] bg-white/14 lg:block"
          />

          {/* CTA + FAQ + Call */}
          <div className="flex flex-col gap-2 lg:items-end">
            <Link
              ref={ctaRef}
              href={quoteHref}
              onPointerMove={handleMagneticMove}
              onPointerLeave={handleMagneticLeave}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[12px] bg-[#FFCC0D] px-6 text-[14.5px] font-extrabold text-[#142438] shadow-lg transition-colors hover:bg-[#F5C000] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-white will-change-transform lg:w-auto"
            >
              <span>{plannerMeta.ctaLabel}</span>
              <LuArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <div className="flex items-center justify-between gap-4 text-[12px] text-[#C9D6E3] lg:justify-end">
              <button
                type="button"
                aria-expanded={faqOpen}
                onClick={() => setFaqOpen(true)}
                className="cursor-pointer underline-offset-4 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFCC0D]"
              >
                {plannerMeta.faqLabel}
              </button>

              <a
                href={telHref}
                className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-[#FFCC0D]"
              >
                <LuPhone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Call us</span>
              </a>
            </div>
          </div>
        </div>

        {/* Honest footnote */}
        <p className="mt-4 text-center text-[12px] text-[#9FB3C8]">
          {plannerMeta.footnote}
        </p>
      </div>

      {/* Cost FAQ dialog */}
      <dialog
        ref={faqDialogRef}
        aria-labelledby="planner-faq-title"
        onCancel={(e) => {
          e.preventDefault();
          setFaqOpen(false);
        }}
        onClick={(e) => {
          if (e.target === faqDialogRef.current) setFaqOpen(false);
        }}
        className="fixed inset-0 z-50 m-auto w-[min(92vw,460px)] rounded-[22px] bg-white p-6 text-[#142438] shadow-2xl backdrop:bg-[#0A1422]/75 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-start justify-between gap-4">
          <h3 id="planner-faq-title" className="text-[20px] leading-tight font-bold text-[#142438]">
            {plannerMeta.faqTitle}
          </h3>
          <button
            type="button"
            onClick={() => setFaqOpen(false)}
            aria-label="Close cost answer"
            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#DDE6EB] text-[#4A5B73] hover:text-[#142438]"
          >
            <LuX className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <p className="mt-3 text-[15px] leading-[1.6] text-[#4A5B73]">
          {plannerMeta.faqAnswer}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Link
            href={quoteHref}
            onClick={() => setFaqOpen(false)}
            className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#0033B8] px-4 text-[13.5px] font-semibold text-white hover:bg-[#002892]"
          >
            <span>{plannerMeta.ctaLabel}</span>
            <LuArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Link
            href={plannerMeta.faqGuideHref}
            onClick={() => setFaqOpen(false)}
            className="text-[13.5px] font-semibold text-[#0033B8] hover:underline"
          >
            {plannerMeta.faqGuideLabel}
          </Link>
        </div>
      </dialog>
    </section>
  );
}
