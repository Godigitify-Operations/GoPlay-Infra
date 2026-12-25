"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";

import { gsap, ScrollTrigger } from "@/lib/gsap";
import { cn } from "@/lib/utils";

type MarqueeItem = {
  label: string;
  dotColor: string;
};

type MarqueeProps = {
  items: readonly MarqueeItem[];
  className?: string;
};

export function Marquee({ items, className }: MarqueeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const skewRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      const track = trackRef.current;
      const skewWrap = skewRef.current;
      if (!container || !track || !skewWrap) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const loopTween = gsap.to(track, {
          xPercent: -50,
          duration: 32,
          ease: "none",
          repeat: -1,
        });

        const skewTo = gsap.quickTo(skewWrap, "skewX", {
          duration: 0.35,
          ease: "power2.out",
        });

        let resetTimer: ReturnType<typeof setTimeout> | undefined;

        const st = ScrollTrigger.create({
          onUpdate: (self) => {
            const vel = self.getVelocity();
            const direction = self.direction >= 0 ? 1 : -1;
            const boost = Math.min(3.2, 1 + Math.abs(vel) / 900);
            gsap.to(loopTween, {
              timeScale: boost * direction,
              duration: 0.25,
              overwrite: "auto",
            });

            const skew = Math.max(-8, Math.min(8, vel / 260));
            skewTo(skew);

            clearTimeout(resetTimer);
            resetTimer = setTimeout(() => {
              skewTo(0);
              gsap.to(loopTween, {
                timeScale: direction,
                duration: 0.5,
                overwrite: "auto",
              });
            }, 140);
          },
        });

        const onEnter = () => {
          gsap.to(loopTween, {
            timeScale: 0,
            duration: 0.35,
            overwrite: "auto",
          });
        };
        const onLeave = () => {
          gsap.to(loopTween, {
            timeScale: 1,
            duration: 0.45,
            overwrite: "auto",
          });
        };

        container.addEventListener("pointerenter", onEnter);
        container.addEventListener("pointerleave", onLeave);

        return () => {
          clearTimeout(resetTimer);
          st.kill();
          loopTween.kill();
          container.removeEventListener("pointerenter", onEnter);
          container.removeEventListener("pointerleave", onLeave);
        };
      });
    },
    { scope: containerRef },
  );

  const repeated = [...items, ...items];

  return (
    <div
      ref={containerRef}
      className={cn("overflow-hidden select-none", className)}
      aria-label="Sports we build for"
    >
      <div ref={skewRef}>
        <div ref={trackRef} className="flex w-max items-center will-change-transform">
          {repeated.map((item, idx) => (
            <span
              key={`${item.label}-${idx}`}
              className="flex items-center gap-8 pr-8 text-[32px] font-bold tracking-[-0.03em] whitespace-nowrap text-goplay-ink sm:gap-10 sm:pr-10 sm:text-[44px]"
              aria-hidden={idx >= items.length}
            >
              <span>{item.label}</span>
              <span
                className="inline-block size-3 shrink-0 rounded-full sm:size-3.5"
                style={{ backgroundColor: item.dotColor }}
                aria-hidden="true"
              />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
