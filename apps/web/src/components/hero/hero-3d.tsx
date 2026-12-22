"use client";

import { cn } from "@goplay/ui/lib/utils";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";

// three.js, react-three-fiber and the scene (~250 KB gzipped) load only here,
// only in the browser, only on devices that pass canShow3D().
const HeroScene = dynamic(() => import("@/components/hero/hero-scene"), { ssr: false });

/**
 * 3D only for large screens on capable devices, with motion allowed and WebGL
 * available. Everyone else keeps the server-rendered fallback (hero photo or
 * brand shapes).
 */
function canShow3D(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (!window.matchMedia("(min-width: 1024px)").matches) return false;
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };
  if (nav.connection?.saveData) return false;
  if ((nav.hardwareConcurrency ?? 8) < 4) return false;
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 4) return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Run after the browser is idle (Safari has no requestIdleCallback). */
function whenIdle(fn: () => void) {
  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(fn, { timeout: 2500 });
  } else {
    setTimeout(fn, 1200);
  }
}

export function Hero3D({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const [onScreen, setOnScreen] = useState(true);

  // Decide after the page has painted, so the hero text and fallback come first.
  useEffect(() => {
    let cancelled = false;
    whenIdle(() => {
      if (!cancelled && canShow3D()) setEnabled(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Stop drawing while the hero is scrolled out of view.
  useEffect(() => {
    if (!enabled || !box.current) return;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry?.isIntersecting ?? true));
    io.observe(box.current);
    return () => io.disconnect();
  }, [enabled]);

  return (
    <div ref={box} className="relative aspect-[4/3] overflow-hidden rounded-3xl">
      {children}
      {enabled && (
        <div
          className={cn(
            "absolute inset-0 bg-brand-blue transition-opacity duration-700",
            ready ? "opacity-100" : "opacity-0",
          )}
        >
          <HeroScene active={onScreen} onReady={() => setReady(true)} />
        </div>
      )}
    </div>
  );
}
