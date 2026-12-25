"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";

import { gsap, MOTION } from "@/lib/gsap";
import { cn } from "@/lib/utils";

type ClipRevealProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  start?: string;
  duration?: number;
};

export function ClipReveal({
  children,
  className,
  delay = 0,
  start = "top 85%",
  duration = MOTION.duration.section,
}: ClipRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = ref.current;
      const inner = innerRef.current;
      if (!container || !inner) return;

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
              container,
              { opacity: 0 },
              {
                opacity: 1,
                duration: 0.4,
                delay,
                scrollTrigger: { trigger: container, start, once: true },
              },
            );
            return;
          }

          const tl = gsap.timeline({
            scrollTrigger: { trigger: container, start, once: true },
            delay,
          });

          tl.fromTo(
            container,
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration,
              ease: MOTION.ease.big,
            },
            0,
          ).fromTo(
            inner,
            { scale: 1.15 },
            {
              scale: 1,
              duration,
              ease: MOTION.ease.big,
            },
            0,
          );
        },
      );
    },
    { scope: ref, dependencies: [delay, start, duration] },
  );

  return (
    <div ref={ref} className={cn("overflow-hidden", className)}>
      <div ref={innerRef} className="h-full w-full">
        {children}
      </div>
    </div>
  );
}

