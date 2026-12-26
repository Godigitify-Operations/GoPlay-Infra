"use client";

import { useGSAP } from "@gsap/react";
import { useRef } from "react";

import { gsap, MOTION } from "@/lib/gsap";
import { cn } from "@/lib/utils";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

type YearOdometerProps = {
  year: string;
  label: string;
  /** When false, starts at final digits without rolling from 0000 on mount. */
  rollOnMount?: boolean;
  className?: string;
};

/**
 * Outlined 4-digit rolling year odometer for About 02 running track timeline.
 * Decorative (`aria-hidden="true"`): the real year lives in every chapter card.
 */
export function YearOdometer({
  year,
  label,
  className,
}: YearOdometerProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const stripRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const hasMountedRef = useRef(false);

  const normalized = year.replace(/\D/g, "").padStart(4, "0").slice(-4);
  const digits = normalized.split("").map((d) => Number(d));

  useGSAP(
    () => {
      const reduced = window.matchMedia(MOTION.reducedQuery).matches;

      digits.forEach((digit, idx) => {
        const strip = stripRefs.current[idx];
        if (!strip) return;

        const targetY = -digit * 10;

        if (reduced) {
          gsap.set(strip, { yPercent: targetY });
          return;
        }

        if (!hasMountedRef.current) {
          gsap.fromTo(
            strip,
            { yPercent: 0 },
            {
              yPercent: targetY,
              duration: 1.0,
              delay: 0.25 + idx * 0.06,
              ease: "power4.inOut",
              overwrite: true,
            },
          );
        } else {
          gsap.to(strip, {
            yPercent: targetY,
            duration: 0.78,
            delay: idx * 0.05,
            ease: "power4.inOut",
            overwrite: true,
          });
        }
      });

      hasMountedRef.current = true;
    },
    { scope: wrapRef, dependencies: [normalized] },
  );

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className={cn("select-none lg:text-right", className)}
    >
      <div className="about-year-outline inline-flex h-[1em] items-start overflow-hidden text-[56px] leading-[1] font-black tracking-[-0.04em] tabular-nums sm:text-[76px] lg:text-[96px]">
        {[0, 1, 2, 3].map((slot) => (
          <span
            key={slot}
            className="relative inline-block h-[1em] w-[0.64em] overflow-hidden text-center"
          >
            <span
              ref={(el) => {
                stripRefs.current[slot] = el;
              }}
              className="flex flex-col will-change-transform"
              style={{ transform: `translateY(${-digits[slot] * 10}%)` }}
            >
              {DIGITS.map((d) => (
                <span key={d} className="block h-[1em] leading-[1]">
                  {d}
                </span>
              ))}
            </span>
          </span>
        ))}
      </div>

      <p className="mt-1.5 text-[11.5px] font-semibold tracking-[0.18em] text-[#9FB3C8] uppercase lg:mt-2">
        {label}
      </p>
    </div>
  );
}
