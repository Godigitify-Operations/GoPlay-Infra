"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

type ShopRevealProps = {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
};

/**
 * Calm once-only fade-up reveal for Shop home blocks.
 * - Uses native IntersectionObserver + CSS transform/opacity (no Lenis, no GSAP pin).
 * - Server HTML renders visible (no-JS safe).
 * - Respects prefers-reduced-motion automatically via CSS.
 */
export function ShopReveal({
  children,
  className,
  delayMs = 0,
}: ShopRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "hidden" | "shown">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      return;
    }

    const raf = requestAnimationFrame(() => setState("hidden"));

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setState("shown");
          io.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" },
    );
    io.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      data-shop-reveal={state}
      className={cn("shop-reveal", className)}
    >
      {children}
    </div>
  );
}
