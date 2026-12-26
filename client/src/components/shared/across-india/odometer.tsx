"use client";

import type { gsap } from "@/lib/gsap";

const inFormatter = new Intl.NumberFormat("en-IN");

type OdometerProps = {
  value: number;
  suffix?: string;
  id: string;
  srLabel?: string;
  className?: string;
};

// Server renders every strip positioned at its final digit via CSS transform
// so SEO, no-JS, and reduced-motion users always see the exact final value.
export function Odometer({
  value,
  suffix = "",
  id,
  srLabel,
  className = "",
}: OdometerProps) {
  const formatted = inFormatter.format(value) + suffix;
  const chars = [...formatted];

  return (
    <span
      className={`inline-flex items-baseline leading-none tabular-nums ${className}`}
      data-odo={id}
    >
      <span className="sr-only">{srLabel ?? formatted}</span>
      <span aria-hidden="true" className="inline-flex items-baseline">
        {chars.map((ch, i) => {
          if (/\d/.test(ch)) {
            const digit = Number(ch);
            const steps = 10 + digit;
            return (
              <span
                key={i}
                className="inline-block h-[1.05em] overflow-hidden align-top leading-[1.05em]"
              >
                <span
                  data-odo-strip
                  data-digit={digit}
                  className="flex flex-col will-change-transform"
                  style={{ transform: `translateY(-${steps * 1.05}em)` }}
                >
                  {Array.from({ length: steps + 1 }, (_, n) => (
                    <span
                      key={n}
                      className="block h-[1.05em] leading-[1.05em]"
                    >
                      {n % 10}
                    </span>
                  ))}
                </span>
              </span>
            );
          }
          return (
            <span key={i} className="leading-[1.05em]">
              {ch}
            </span>
          );
        })}
      </span>
    </span>
  );
}

// Rolls each digit strip from 0 -> 10 + digit inside a GSAP timeline.
export function rollOdometer(
  tl: gsap.core.Timeline,
  container: Element | null,
  at: number = 0,
) {
  if (!container) return;
  container
    .querySelectorAll<HTMLElement>("[data-odo-strip]")
    .forEach((strip, i) => {
      const digit = Number(strip.dataset.digit ?? "0");
      const targetEm = (10 + digit) * 1.05;
      tl.fromTo(
        strip,
        { y: "0em" },
        {
          y: `-${targetEm}em`,
          duration: 1.8,
          ease: "power3.out",
        },
        at + i * 0.08,
      );
    });
}
