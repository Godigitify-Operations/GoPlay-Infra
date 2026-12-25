"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";

import { gsap } from "@/lib/gsap";
import { cn } from "@/lib/utils";

type MagneticButtonProps = {
  children: React.ReactNode;
  className?: string;
  strength?: number;
};

export function MagneticButton({
  children,
  className,
  strength = 12,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      const mm = gsap.matchMedia();

      mm.add(
        "(pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {
          const xTo = gsap.quickTo(el, "x", {
            duration: 0.45,
            ease: "elastic.out(1, 0.45)",
          });
          const yTo = gsap.quickTo(el, "y", {
            duration: 0.45,
            ease: "elastic.out(1, 0.45)",
          });

          const onMove = (e: PointerEvent) => {
            const rect = el.getBoundingClientRect();
            const relX =
              (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
            const relY =
              (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
            xTo(Math.max(-strength, Math.min(strength, relX * strength)));
            yTo(Math.max(-strength, Math.min(strength, relY * strength)));
          };

          const onLeave = () => {
            xTo(0);
            yTo(0);
          };

          el.addEventListener("pointermove", onMove);
          el.addEventListener("pointerleave", onLeave);

          return () => {
            el.removeEventListener("pointermove", onMove);
            el.removeEventListener("pointerleave", onLeave);
            gsap.set(el, { x: 0, y: 0 });
          };
        },
      );
    },
    { scope: ref, dependencies: [strength] },
  );

  return (
    <div ref={ref} className={cn("inline-flex", className)}>
      {children}
    </div>
  );
}
