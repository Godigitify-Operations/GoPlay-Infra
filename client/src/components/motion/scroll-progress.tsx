"use client";

import { useGSAP } from "@gsap/react";
import { useRef } from "react";

import { gsap, MOTION } from "@/lib/gsap";

export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const bar = barRef.current;
      if (!bar) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          bar,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: document.documentElement,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.15,
            },
          },
        );
      });

      mm.add(MOTION.reducedQuery, () => {
        gsap.set(bar, { scaleX: 0, opacity: 0 });
      });

      return () => mm.revert();
    },
    { scope: barRef },
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] motion-reduce:hidden"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left will-change-transform"
        style={{
          transform: "scaleX(0)",
          background:
            "linear-gradient(90deg, #0033B8 0%, #00A9E0 35%, #1B9800 68%, #FFCC0D 100%)",
        }}
      />
    </div>
  );
}
