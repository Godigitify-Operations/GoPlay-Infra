"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";

import { gsap, MOTION } from "@/lib/gsap";
import { cn } from "@/lib/utils";

type StickerVariant = "ball" | "star" | "stripe" | "lightning";

type BrandStickerProps = {
  variant: StickerVariant;
  color?: string;
  className?: string;
  parallax?: number;
};

export function BrandSticker({
  variant,
  color = "#FFCC0D",
  className,
  parallax = 20,
}: BrandStickerProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          el,
          { scale: 0, rotation: -20 },
          {
            scale: 1,
            rotation: 0,
            duration: 0.7,
            ease: MOTION.ease.pop,
            scrollTrigger: {
              trigger: el,
              start: "top 74%",
              once: true,
            },
          },
        );

        gsap.to(el, {
          y: -parallax,
          ease: "none",
          scrollTrigger: {
            trigger: el.parentElement ?? el,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        });
      });
    },
    { scope: ref, dependencies: [parallax] },
  );

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(
        "pointer-events-none flex size-10 items-center justify-center rounded-2xl shadow-sm select-none",
        className,
      )}
      style={{ backgroundColor: color }}
    >
      {variant === "ball" && (
        <svg viewBox="0 0 24 24" className="size-6 stroke-goplay-ink" fill="none" strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 3a14 14 0 0 0 0 18M3 12h18" />
        </svg>
      )}
      {variant === "star" && (
        <svg viewBox="0 0 24 24" className="size-5 fill-goplay-ink">
          <path d="m12 2 2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
        </svg>
      )}
      {variant === "stripe" && (
        <svg viewBox="0 0 24 24" className="size-6 stroke-white" fill="none" strokeWidth="3" strokeLinecap="round">
          <path d="M5 17 15 7M9 17 19 7" />
        </svg>
      )}
      {variant === "lightning" && (
        <svg viewBox="0 0 24 24" className="size-5 fill-goplay-ink">
          <path d="M13 2 3 14h7l-1 8 10-12h-7l1-8z" />
        </svg>
      )}
    </div>
  );
}

