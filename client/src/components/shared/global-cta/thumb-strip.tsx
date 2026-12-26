"use client";

import Link from "next/link";

import type { SlideKey, StripItem } from "@/content/cta-slides";
import { cn } from "@/lib/utils";

type ThumbStripProps = {
  items: readonly StripItem[];
  activeKey: SlideKey;
  activeAccent: string;
  eyebrow: string;
  hint: string;
  paused: boolean;
  inView: boolean;
  reduced: boolean;
  onSelectSlide: (key: SlideKey) => void;
};

export function ThumbStrip({
  items,
  activeKey,
  activeAccent,
  eyebrow,
  hint,
  paused,
  inView,
  reduced,
  onSelectSlide,
}: ThumbStripProps) {
  const trackItems = [...items, ...items];
  const shouldPause = paused || !inView || reduced;

  return (
    <div data-cta="strip" className="mt-6 lg:mt-6">
      {/* Header row */}
      <div className="mb-3.5 flex items-center justify-between gap-4 px-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5A6B80]">
          {eyebrow}
        </p>
        <p className="hidden text-[12.5px] font-medium text-[#5A6B80] sm:block">
          {hint}
        </p>
      </div>

      {/* Masked seamless marquee */}
      <div
        className="group/strip relative overflow-x-hidden py-2"
        style={{
          maskImage:
            "linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)",
        }}
      >
        <div
          className={cn(
            "flex w-max gap-3.5 pr-3.5",
            !reduced ? "cta-strip-marquee" : "",
            "group-hover/strip:[animation-play-state:paused]",
          )}
          style={{
            animationPlayState: shouldPause ? "paused" : "running",
            willChange: inView && !reduced ? "transform" : "auto",
          }}
        >
          {trackItems.map((item, idx) => {
            const isDuplicate = idx >= items.length;
            const isCurrent = Boolean(item.slide) && item.slide === activeKey;

            const inner = (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.thumb}
                  alt=""
                  loading="lazy"
                  draggable={false}
                  className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover/thumb:scale-[1.06]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1626]/82 via-[#0B1626]/18 to-transparent"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 text-left">
                  <span className="block text-[9.5px] font-bold uppercase tracking-[0.12em] text-white/75">
                    {item.kind}
                  </span>
                  <span className="block text-[13.5px] font-semibold leading-tight text-white">
                    {item.label}
                  </span>
                </div>
              </>
            );

            const tileClass = cn(
              "group/thumb relative h-[96px] w-[144px] shrink-0 overflow-hidden rounded-[16px] bg-[#DCE2E8] transition-transform duration-300 ease-out hover:-translate-y-[5px] sm:h-[108px] sm:w-[178px]",
              isCurrent
                ? "shadow-[0_10px_24px_rgba(11,22,38,0.16)]"
                : "shadow-[0_6px_18px_rgba(11,22,38,0.08)]",
            );

            const activeStyle: React.CSSProperties | undefined = isCurrent
              ? {
                  boxShadow: `0 0 0 3px #FFFFFF, 0 0 0 6px ${activeAccent}, 0 12px 26px rgba(11,22,38,0.16)`,
                }
              : undefined;

            if (item.slide) {
              return (
                <button
                  key={`${idx}-${item.label}`}
                  type="button"
                  aria-hidden={isDuplicate ? "true" : undefined}
                  tabIndex={isDuplicate ? -1 : 0}
                  aria-label={isDuplicate ? undefined : `Show ${item.label.toLowerCase()}`}
                  onClick={() => onSelectSlide(item.slide!)}
                  style={activeStyle}
                  className={cn(
                    tileClass,
                    "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0033B8] focus-visible:ring-offset-2",
                  )}
                >
                  {inner}
                </button>
              );
            }

            return (
              <Link
                key={`${idx}-${item.label}`}
                href={item.href ?? "/products"}
                aria-hidden={isDuplicate ? "true" : undefined}
                tabIndex={isDuplicate ? -1 : 0}
                style={activeStyle}
                className={cn(
                  tileClass,
                  "block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0033B8] focus-visible:ring-offset-2",
                )}
              >
                {inner}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
