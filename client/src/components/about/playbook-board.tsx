"use client";

import { Caveat } from "next/font/google";
import Link from "next/link";
import { useRef, useState } from "react";
import { LuArrowRight, LuCheck, LuX } from "react-icons/lu";

import { playbookMeta, plays } from "@/content/about";
import { useReveal } from "@/lib/motion/use-reveal";
import { cn } from "@/lib/utils";

const caveat = Caveat({
  subsets: ["latin"],
  weight: "600",
  display: "swap",
});

const FELT_BOARD_STYLE: React.CSSProperties = {
  backgroundColor: "#1E6A3A",
  backgroundImage:
    "radial-gradient(rgba(255,255,255,0.065) 1px, transparent 1px), radial-gradient(rgba(8,32,16,0.14) 1px, transparent 1px), radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(8,32,16,0.34) 100%)",
  backgroundSize: "8px 8px, 11px 11px, 100% 100%",
  backgroundPosition: "0 0, 4px 5px, 0 0",
};

const ALU_FRAME_STYLE: React.CSSProperties = {
  background: "linear-gradient(180deg, #E3E6EA 0%, #B9BFC7 55%, #A4ABB4 100%)",
  boxShadow:
    "0 28px 60px -24px rgba(20, 36, 56, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.8)",
};

export function PlaybookBoard() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const hasActive = activeIdx !== null;

  useReveal(sectionRef, {
    start: "top 80%",
    build: (tl, q, { mobile }) => {
      const pill = q('[data-pb="pill"]');
      const heading = q('[data-pb="heading"]');
      const side = q('[data-pb="side"]');
      const strike = q('[data-pb="strike"]');
      const underline = q('[data-pb="underline"]');
      const board = q('[data-pb="board"]');
      const headers = q('[data-pb="header"]');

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
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: 0.65, ease: "power3.out" },
          0.12,
        );
      }
      if (side.length) {
        tl.fromTo(
          side,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" },
          0.22,
        );
      }
      if (board.length) {
        tl.fromTo(
          board,
          { y: 50, rotate: -0.6, opacity: 0 },
          { y: 0, rotate: 0, opacity: 1, duration: 0.9, ease: "power3.out" },
          0.28,
        );
      }
      if (strike.length) {
        tl.fromTo(
          strike,
          { drawSVG: "0%" },
          { drawSVG: "100%", duration: 0.7, ease: "power2.inOut" },
          0.65,
        );
      }
      if (underline.length) {
        tl.fromTo(
          underline,
          { drawSVG: "0%" },
          { drawSVG: "100%", duration: 0.6, ease: "power2.out" },
          1.15,
        );
      }
      if (headers.length) {
        tl.fromTo(
          headers,
          { y: -20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.1,
            ease: "back.out(2)",
          },
          0.65,
        );
      }

      const rowStep = mobile ? 0.18 : 0.24;
      plays.forEach((_, idx) => {
        const at = 0.85 + idx * rowStep;
        const leftStrip = q(`[data-pb-left="${idx}"]`);
        const arrow = q(`[data-pb-arrow="${idx}"]`);
        const note = q(`[data-pb-note="${idx}"]`);
        const rightStrip = q(`[data-pb-right="${idx}"]`);

        if (leftStrip.length) {
          tl.fromTo(
            leftStrip,
            { y: -18, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.45, ease: "back.out(2)" },
            at,
          );
        }
        if (arrow.length) {
          tl.fromTo(
            arrow,
            { drawSVG: "0%" },
            { drawSVG: "100%", duration: 0.65, ease: "power1.inOut" },
            at + 0.16,
          );
        }
        if (note.length) {
          tl.fromTo(
            note,
            { opacity: 0, y: 4 },
            { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" },
            at + 0.42,
          );
        }
        if (rightStrip.length) {
          tl.fromTo(
            rightStrip,
            { y: -18, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.45, ease: "back.out(2)" },
            at + 0.58,
          );
        }
      });
    },
  });

  return (
    <section
      ref={sectionRef}
      id="our-playbook"
      data-section="05"
      data-name="Our playbook"
      data-theme="light"
      data-thread="05"
      data-reveal-section
      aria-labelledby="about-playbook-heading"
      className="overflow-x-clip bg-[#F3F4F1] py-10 lg:py-12"
    >
      <div className="mx-auto max-w-[1328px] px-5 md:px-10 lg:px-14">
        {/* Header row */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.35fr_0.9fr] lg:items-end lg:gap-12">
          <div>
            <p
              data-pb="pill"
              className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-[12px] font-bold tracking-[0.06em] text-[#142438] shadow-xs"
            >
              <span className="text-[#1B9800]">{playbookMeta.number}</span>
              <span>{playbookMeta.eyebrow}</span>
            </p>

            <h2
              id="about-playbook-heading"
              data-pb="heading"
              className="mt-3 text-[32px] leading-[1.06] font-extrabold tracking-[-0.035em] sm:text-[38px] lg:text-[44px]"
            >
              <span className="relative inline-block text-[#8A95A3]">
                <span>{playbookMeta.line1}</span>
                {/* Red marker strike-through */}
                <svg
                  viewBox="0 0 420 26"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  fill="none"
                  className="pointer-events-none absolute top-[54%] -left-[2%] h-[0.42em] w-[104%] -translate-y-1/2"
                >
                  <path
                    data-pb="strike"
                    pathLength={100}
                    d="M4 17 Q140 8 280 13 T416 11"
                    stroke="#E6222E"
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                </svg>
              </span>

              <span className="mt-1 block text-[#142438]">
                {playbookMeta.line2Prefix}
                <span className="relative inline-block">
                  <span>{playbookMeta.line2Highlight}</span>
                  {/* Sun Yellow marker underline */}
                  <svg
                    viewBox="0 0 180 20"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    fill="none"
                    className="pointer-events-none absolute -bottom-[0.14em] -left-[4%] h-[0.28em] w-[108%]"
                  >
                    <path
                      data-pb="underline"
                      pathLength={100}
                      d="M4 12 Q90 6 176 11"
                      stroke="#FFCC0D"
                      strokeWidth="9"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </span>
            </h2>
          </div>

          <p
            data-pb="side"
            className="max-w-[400px] text-[15px] leading-[1.55] text-[#4A5B70] lg:text-[16px]"
          >
            {playbookMeta.sideText}
          </p>
        </div>

        {/* Coach's Tactics Board */}
        <div
          data-pb="board"
          data-thread-anchor="05"
          onPointerLeave={() => setActiveIdx(null)}
          className="relative mt-7 will-change-transform lg:mt-8"
        >
          {/* Corner caps (top) */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 -left-2 z-20 size-[26px] rounded-[6px] bg-[#2D3748] shadow-sm"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 -right-2 z-20 size-[26px] rounded-[6px] bg-[#2D3748] shadow-sm"
          />

          {/* Brushed aluminium frame */}
          <div
            style={ALU_FRAME_STYLE}
            className="about-alu-frame rounded-[14px] bg-[#B9BFC7] p-[12px] lg:p-[14px]"
          >
            {/* Green felt magnetic board */}
            <div
              style={FELT_BOARD_STYLE}
              className="about-felt-board relative overflow-hidden rounded-[6px] bg-[#1E6A3A] px-3.5 py-5 sm:px-6 lg:px-9 lg:py-7"
            >
              {/* Printed white pitch lines (18% opacity) */}
              <svg
                viewBox="0 0 1160 580"
                preserveAspectRatio="none"
                aria-hidden="true"
                fill="none"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.18]"
              >
                <rect
                  x="18"
                  y="18"
                  width="1124"
                  height="544"
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
                <line
                  x1="580"
                  y1="18"
                  x2="580"
                  y2="562"
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
                <circle
                  cx="580"
                  cy="290"
                  r="82"
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
                <circle cx="580" cy="290" r="4" fill="#FFFFFF" />
                <rect
                  x="18"
                  y="150"
                  width="135"
                  height="280"
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
                <rect
                  x="1007"
                  y="150"
                  width="135"
                  height="280"
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
              </svg>

              {/* Column header magnetic strips */}
              <div className="relative z-10 grid grid-cols-2 gap-2.5 lg:grid-cols-[1fr_180px_1fr] lg:gap-5">
                <div
                  data-pb="header"
                  className="flex h-[44px] items-center gap-2 rounded-[6px] bg-[#E6222E] px-3 text-[11px] font-extrabold tracking-[0.06em] text-white uppercase shadow-[0_6px_14px_-6px_rgba(0,0,0,0.45)] lg:gap-3 lg:px-4 lg:text-[13px]"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white text-[#E6222E]"
                  >
                    <LuX className="h-3.5 w-3.5" strokeWidth={3} />
                  </span>
                  <span className="truncate lg:hidden">
                    {playbookMeta.leftHeaderShort}
                  </span>
                  <span className="hidden lg:inline">
                    {playbookMeta.leftHeader}
                  </span>
                </div>

                <div className="hidden lg:block" aria-hidden="true" />

                <div
                  data-pb="header"
                  className="flex h-[44px] items-center gap-2 rounded-[6px] bg-[#FFCC0D] px-3 text-[11px] font-extrabold tracking-[0.06em] text-[#142438] uppercase shadow-[0_6px_14px_-6px_rgba(0,0,0,0.45)] lg:gap-3 lg:px-4 lg:text-[13px]"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#142438] text-[#FFCC0D]"
                  >
                    <LuCheck className="h-3.5 w-3.5" strokeWidth={3} />
                  </span>
                  <span className="truncate lg:hidden">
                    {playbookMeta.rightHeaderShort}
                  </span>
                  <span className="hidden lg:inline">
                    {playbookMeta.rightHeader}
                  </span>
                </div>
              </div>

              {/* 6 Plays ordered list */}
              <ol
                aria-label="Six GoPlay practices compared to common shortcuts"
                className="relative z-10 mt-5 flex flex-col gap-5 lg:mt-6 lg:gap-4"
              >
                {plays.map((play, idx) => {
                  const isActive = activeIdx === idx;
                  const isDimmed = hasActive && !isActive;

                  return (
                    <li key={play.shortcut}>
                      <button
                        type="button"
                        onPointerEnter={(e) => {
                          if (e.pointerType === "mouse") setActiveIdx(idx);
                        }}
                        onFocus={() => setActiveIdx(idx)}
                        onBlur={() => setActiveIdx(null)}
                        onClick={() =>
                          setActiveIdx((prev) => (prev === idx ? null : idx))
                        }
                        className="group grid w-full cursor-pointer grid-cols-1 items-center gap-2 text-left focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-[#FFCC0D] lg:min-h-[68px] lg:grid-cols-[1fr_180px_1fr] lg:gap-5"
                      >
                        {/* Left strip: Usual shortcut (slightly crooked) */}
                        <span
                          data-pb-left={idx}
                          style={{ transform: `rotate(${play.tilt}deg)` }}
                          className={cn(
                            "relative flex min-h-[52px] items-center gap-3 rounded-[6px] bg-[#FBFBF7] px-3 py-2.5 text-[14.5px] leading-snug text-[#5B6573] shadow-[0_3px_0_rgba(11,22,38,0.18),0_10px_18px_-8px_rgba(0,0,0,0.4)] transition-[opacity,background-color] duration-250 lg:px-4 lg:text-[15.5px]",
                            isDimmed && "opacity-75",
                            isActive && "bg-white",
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className="flex size-8 shrink-0 items-center justify-center rounded-full text-white shadow-[0_3px_6px_rgba(0,0,0,0.3)]"
                            style={{
                              background:
                                "radial-gradient(circle at 35% 30%, #FF6B73 0%, #E6222E 58%, #9E111B 100%)",
                            }}
                          >
                            <LuX className="h-4 w-4" strokeWidth={3} />
                          </span>
                          <span>
                            <span className="sr-only">Usual shortcut: </span>
                            {play.shortcut}
                          </span>
                        </span>

                        {/* Middle connector: desktop horizontal curved arrow */}
                        <span
                          aria-hidden="true"
                          className="relative hidden flex-col items-center justify-center lg:flex"
                        >
                          <span
                            data-pb-note={idx}
                            className={cn(
                              caveat.className,
                              "mb-[-6px] text-[22px] leading-none transition-colors duration-200",
                              isActive
                                ? "text-[#FFCC0D]"
                                : isDimmed
                                  ? "text-white/45"
                                  : "text-white/85",
                            )}
                          >
                            Play {String(idx + 1).padStart(2, "0")}
                          </span>
                          <svg
                            viewBox="0 0 180 34"
                            fill="none"
                            className={cn(
                              "h-[30px] w-full overflow-visible transition-opacity duration-200",
                              isDimmed ? "opacity-40" : "opacity-100",
                            )}
                          >
                            <path
                              data-pb-arrow={idx}
                              pathLength={100}
                              d="M8 26 Q88 2 168 22"
                              stroke={isActive ? "#FFCC0D" : "#FFFFFF"}
                              strokeWidth={isActive ? "3.2" : "2"}
                              strokeLinecap="round"
                              className={cn(isActive && "about-dash-flow")}
                            />
                            <path
                              data-pb-arrow={idx}
                              pathLength={100}
                              d="M159 13 L170 22 L157 26"
                              stroke={isActive ? "#FFCC0D" : "#FFFFFF"}
                              strokeWidth={isActive ? "3.2" : "2"}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>

                        {/* Mobile vertical curved arrow + handwritten Play note */}
                        <span
                          aria-hidden="true"
                          className="flex items-center justify-center gap-2 py-0.5 lg:hidden"
                        >
                          <svg
                            viewBox="0 0 36 32"
                            fill="none"
                            className="h-7 w-8"
                          >
                            <path
                              data-pb-arrow={idx}
                              pathLength={100}
                              d="M18 3 Q4 16 18 27"
                              stroke={isActive ? "#FFCC0D" : "#FFFFFF"}
                              strokeWidth={isActive ? "3" : "2"}
                              strokeLinecap="round"
                              className={cn(isActive && "about-dash-flow")}
                            />
                            <path
                              data-pb-arrow={idx}
                              pathLength={100}
                              d="M12 22 L18 28 L23 20"
                              stroke={isActive ? "#FFCC0D" : "#FFFFFF"}
                              strokeWidth={isActive ? "3" : "2"}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          <span
                            data-pb-note={idx}
                            className={cn(
                              caveat.className,
                              "text-[20px] leading-none",
                              isActive ? "text-[#FFCC0D]" : "text-white/85",
                            )}
                          >
                            Play {String(idx + 1).padStart(2, "0")}
                          </span>
                        </span>

                        {/* Right strip: The GoPlay way (perfectly straight) */}
                        <span
                          data-pb-right={idx}
                          className={cn(
                            "relative flex min-h-[52px] items-center gap-3 rounded-[6px] bg-[#FBFBF7] px-3 py-2.5 text-[14.5px] leading-snug font-bold text-[#142438] shadow-[0_3px_0_rgba(11,22,38,0.18),0_10px_18px_-8px_rgba(0,0,0,0.4)] transition-[opacity,background-color] duration-250 lg:px-4 lg:text-[15.5px]",
                            isDimmed && "opacity-75",
                            isActive && "bg-white ring-2 ring-[#FFCC0D]",
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className="flex size-8 shrink-0 items-center justify-center rounded-full text-[#142438] shadow-[0_3px_6px_rgba(0,0,0,0.3)]"
                            style={{
                              background:
                                "radial-gradient(circle at 35% 30%, #FFE678 0%, #FFCC0D 58%, #C49300 100%)",
                            }}
                          >
                            <LuCheck className="h-4 w-4" strokeWidth={3} />
                          </span>
                          <span>
                            <span className="sr-only">The GoPlay way: </span>
                            {play.ours}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Aluminium marker tray with red, blue, black markers and eraser */}
            <div
              aria-hidden="true"
              className="mt-2.5 flex h-[22px] items-center gap-3 rounded-[4px] bg-gradient-to-b from-[#CBD2DA] to-[#98A1AC] px-6 shadow-[inset_0_2px_4px_rgba(0,0,0,0.2)] lg:px-10"
            >
              <span className="h-[9px] w-[76px] rounded-full bg-[#E6222E] shadow-xs sm:w-[96px]" />
              <span className="h-[9px] w-[76px] rounded-full bg-[#0033B8] shadow-xs sm:w-[96px]" />
              <span className="hidden h-[9px] w-[96px] rounded-full bg-[#142438] shadow-xs sm:block" />
              <span className="ml-2 hidden h-[12px] w-[62px] rounded-[3px] border-t-4 border-[#142438] bg-[#E8E2D0] shadow-xs sm:block" />
            </div>
          </div>

          {/* Corner caps (bottom) */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-2 -left-2 z-20 size-[26px] rounded-[6px] bg-[#2D3748] shadow-sm"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-2 -bottom-2 z-20 size-[26px] rounded-[6px] bg-[#2D3748] shadow-sm"
          />
        </div>

        {/* Footer disclaimer + CTAs */}
        <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13px] text-[#7A8899]">{playbookMeta.footnote}</p>

          <div className="flex flex-wrap items-center gap-5">
            <Link
              href={playbookMeta.primary.href}
              className="group inline-flex h-[48px] items-center justify-center gap-2 rounded-[12px] bg-[#142438] px-6 text-[14.5px] font-bold text-white transition-colors hover:bg-[#0033B8] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]"
            >
              <span>{playbookMeta.primary.label}</span>
              <LuArrowRight
                aria-hidden="true"
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>

            <Link
              href={playbookMeta.secondary.href}
              className="border-b-[3px] border-[#FFCC0D] pb-1 text-[14.5px] font-bold text-[#142438] transition-colors hover:border-[#0033B8] hover:text-[#0033B8]"
            >
              {playbookMeta.secondary.label}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
