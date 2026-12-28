"use client";

import { gsap, ScrollTrigger } from "@/lib/gsap";

import { isReduced } from "./motion-capabilities";
import { readSectionRegistry } from "./section-registry";

type HeaderThemeOptions = {
  isMenuOpen: () => boolean;
};

/**
 * Coordinates two header behaviours:
 * 1) Sets `header[data-on="dark|light"]` from the active `[data-section]`.
 * 2) Hides header on scroll down past 200px (`yPercent: -100`, 0.35s) and shows
 *    on any scroll up, focus inside header, or while a menu is open.
 */
export function initHeaderTheme(
  headerEl: HTMLElement,
  opts: HeaderThemeOptions,
): () => void {
  if (typeof window === "undefined") return () => {};

  const triggers: ScrollTrigger[] = [];
  let rebindRaf = 0;

  const applyTheme = (theme: "light" | "dark") => {
    headerEl.dataset.on = opts.isMenuOpen() ? "light" : theme;
  };

  const bindSections = () => {
    triggers.forEach((st) => st.kill());
    triggers.length = 0;

    const sections = readSectionRegistry();

    // Default to light on pages without Home/section theme markers.
    if (!sections.length) {
      applyTheme("light");
      return;
    }

    // Seed initial theme for whichever section currently overlaps y=64.
    const hit = sections.find((s) => {
      const r = s.el.getBoundingClientRect();
      return r.top <= 64 && r.bottom >= 64;
    });
    applyTheme(hit?.theme ?? "light");

    sections.forEach((s) => {
      const st = ScrollTrigger.create({
        trigger: s.el,
        start: "top 64px",
        end: "bottom 64px",
        onEnter: () => applyTheme(s.theme),
        onEnterBack: () => applyTheme(s.theme),
      });
      triggers.push(st);
    });
  };

  const onRouteChange = () => {
    cancelAnimationFrame(rebindRaf);
    rebindRaf = requestAnimationFrame(() => {
      bindSections();
      ScrollTrigger.refresh();
    });
  };

  bindSections();

  let hidden = false;
  let lastY = window.scrollY;

  const showHeader = () => {
    if (!hidden) return;
    hidden = false;
    gsap.to(headerEl, {
      yPercent: 0,
      duration: 0.35,
      ease: "power3.out",
      overwrite: true,
    });
  };

  const hideHeader = () => {
    if (hidden || opts.isMenuOpen()) return;
    hidden = true;
    gsap.to(headerEl, {
      yPercent: -100,
      duration: 0.35,
      ease: "power3.out",
      overwrite: true,
    });
  };

  const onScroll = () => {
    if (isReduced()) {
      showHeader();
      return;
    }

    const y = window.scrollY;
    const dy = y - lastY;
    lastY = y;

    if (opts.isMenuOpen() || y <= 200) {
      showHeader();
      return;
    }

    if (dy > 6) hideHeader();
    else if (dy < -4) showHeader();
  };

  const onFocusIn = () => {
    showHeader();
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("goplay:route-change", onRouteChange);
  headerEl.addEventListener("focusin", onFocusIn);

  return () => {
    cancelAnimationFrame(rebindRaf);
    triggers.forEach((st) => st.kill());
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("goplay:route-change", onRouteChange);
    headerEl.removeEventListener("focusin", onFocusIn);
    gsap.set(headerEl, { clearProps: "transform" });
  };
}
