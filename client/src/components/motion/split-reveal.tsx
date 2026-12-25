"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";

import { gsap, MOTION, SplitText } from "@/lib/gsap";
import { cn } from "@/lib/utils";

type SplitRevealProps = {
  children: React.ReactNode;
  as?: "h1" | "h2" | "h3" | "p" | "div";
  className?: string;
  delay?: number;
  start?: string;
  immediate?: boolean;
};

export function SplitReveal({
  children,
  as: Tag = "h2",
  className,
  delay = 0,
  start = "top 80%",
  immediate = false,
}: SplitRevealProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          reduced: MOTION.reducedQuery,
          motion: "(prefers-reduced-motion: no-preference)",
        },
        (context) => {
          const { reduced } = context.conditions ?? {};

          if (reduced) {
            gsap.fromTo(
              el,
              { opacity: 0 },
              {
                opacity: 1,
                duration: 0.4,
                delay,
                ease: MOTION.ease.enter,
                scrollTrigger: immediate
                  ? undefined
                  : { trigger: el, start, once: true },
              },
            );
            return;
          }

          const split = SplitText.create(el, {
            type: "lines,words",
            mask: "lines",
            linesClass: "overflow-hidden block",
          });

          gsap.fromTo(
            split.words,
            { yPercent: 110, opacity: 0.01 },
            {
              yPercent: 0,
              opacity: 1,
              duration: MOTION.duration.text,
              delay,
              stagger: MOTION.duration.stagger,
              ease: MOTION.ease.enter,
              scrollTrigger: immediate
                ? undefined
                : { trigger: el, start, once: true },
            },
          );

          return () => {
            split.revert();
          };
        },
      );
    },
    { scope: ref, dependencies: [delay, start, immediate] },
  );

  return (
    <Tag ref={ref as never} className={cn(className)}>
      {children}
    </Tag>
  );
}

