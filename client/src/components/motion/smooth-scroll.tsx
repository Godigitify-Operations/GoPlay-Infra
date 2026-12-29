"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { Suspense, useEffect } from "react";

import { gsap, ScrollTrigger } from "@/lib/gsap";

import { isFull, isReduced, subscribeMotionMode } from "./motion-capabilities";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

const CALM_ROUTE_PREFIXES = [
  "/shop",
  "/cart",
  "/checkout",
  "/order",
  "/account",
  "/login",
  "/register",
  "/verify-email",
  "/forgot-password",
  "/reset-password",
] as const;

function isCalmRoute(pathname: string): boolean {
  return CALM_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function ScrollRouteRefresh() {
  const pathname = usePathname();

  useEffect(() => {
    window.dispatchEvent(new Event("goplay:route-change"));
    if (isCalmRoute(pathname)) return;
    if (window.location.hash) return;
    if (window.__lenis) {
      window.__lenis.scrollTo(0, { immediate: true });
    }
    const raf = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 220);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [pathname]);

  return null;
}

function SmoothScrollManager() {
  const pathname = usePathname() || "/";
  const skipLenis = isCalmRoute(pathname);

  useEffect(() => {
    let lenis: Lenis | undefined;
    let tick: ((t: number) => void) | undefined;

    const mount = () => {
      if (skipLenis || lenis || !isFull()) return;

      lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
      window.__lenis = lenis;
      lenis.on("scroll", ScrollTrigger.update);

      tick = (t: number) => lenis?.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    };

    const unmount = () => {
      if (tick) {
        gsap.ticker.remove(tick);
        tick = undefined;
      }
      if (lenis) {
        lenis.off("scroll", ScrollTrigger.update);
        lenis.destroy();
        lenis = undefined;
      }
      window.__lenis = undefined;
    };

    if (skipLenis) {
      unmount();
      return;
    }

    mount();

    // Keep ScrollTrigger positions accurate once webfonts and hero media load.
    let cancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });
    }

    const heroImg = document.querySelector<HTMLImageElement>(
      '[data-section="01"] img',
    );
    const onHeroLoad = () => {
      if (!cancelled) ScrollTrigger.refresh();
    };
    if (heroImg && !heroImg.complete) {
      heroImg.addEventListener("load", onHeroLoad, { once: true });
    }

    const unsubscribe = subscribeMotionMode((mode) => {
      if (mode === "full") mount();
      else unmount();
      ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      heroImg?.removeEventListener("load", onHeroLoad);
      unsubscribe();
      unmount();
    };
  }, [skipLenis]);

  return null;
}

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <SmoothScrollManager />
        <ScrollRouteRefresh />
      </Suspense>
      {children}
    </>
  );
}

export const scrollToEl = (el: Element | null, offset = -72) => {
  if (!el) return;
  const reduced = isReduced();
  if (window.__lenis && !reduced) {
    window.__lenis.scrollTo(el as HTMLElement, { offset });
  } else {
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  }
};

export const scrollToTop = () => {
  const reduced = isReduced();
  if (window.__lenis && !reduced) {
    window.__lenis.scrollTo(0);
  } else {
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }
};

export const stopLenis = () => {
  window.__lenis?.stop();
};

export const startLenis = () => {
  window.__lenis?.start();
};
