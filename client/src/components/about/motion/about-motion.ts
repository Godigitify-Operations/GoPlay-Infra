"use client";

import { gsap, ScrollTrigger } from "@/lib/gsap";

import { isFull, isReduced } from "@/components/motion/motion-capabilities";

/**
 * Coordinates About page scroll-driven upgrades and lazy-loads seam handoffs in Full mode.
 * No side line, no progress pill, no extra overlays.
 */
export function initAboutMotion(wrapper: HTMLElement): () => void {
  if (typeof window === "undefined" || isReduced()) {
    return () => {};
  }

  const triggers: ScrollTrigger[] = [];
  const cleanups: Array<() => void> = [];
  let cancelled = false;

  if (isFull()) {
    // 01 Hero: subtle parallax on hanging net & scroll-velocity wind sway on cards.
    const hero = wrapper.querySelector<HTMLElement>('[data-section="01"]');
    if (hero) {
      const strip = hero.querySelector<HTMLElement>("[data-about-strip]");
      if (strip) {
        const t = gsap.to(strip, {
          y: -14,
          ease: "none",
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });
        if (t.scrollTrigger) triggers.push(t.scrollTrigger);
      }

      // Scroll-velocity card wind sway driven by Lenis velocity when available.
      const cardNodes = hero.querySelectorAll<HTMLElement>("[data-about-card]");
      if (cardNodes.length) {
        let swayTimer = 0;
        const onScroll = () => {
          const vel = window.__lenis?.velocity ?? 0;
          const deg = Math.max(-5, Math.min(5, vel * 0.25));
          gsap.to(cardNodes, {
            rotation: deg,
            duration: 0.35,
            ease: "power2.out",
            overwrite: "auto",
          });
          window.clearTimeout(swayTimer);
          swayTimer = window.setTimeout(() => {
            gsap.to(cardNodes, {
              rotation: 0,
              duration: 0.65,
              ease: "power3.out",
              overwrite: "auto",
            });
          }, 140);
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        cleanups.push(() => {
          window.clearTimeout(swayTimer);
          window.removeEventListener("scroll", onScroll);
        });
      }
    }

    // 06 Squad: subtle 0.92x parallax on crew tile photos.
    const squad = wrapper.querySelector<HTMLElement>('[data-section="06"]');
    if (squad) {
      const crewImgs = squad.querySelectorAll<HTMLElement>("img");
      crewImgs.forEach((img) => {
        const t = gsap.fromTo(
          img,
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: "none",
            scrollTrigger: {
              trigger: img,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          },
        );
        if (t.scrollTrigger) triggers.push(t.scrollTrigger);
      });
    }

    // Dynamically import seam handoffs in Full mode only (keeps touch bundle lean).
    // Note: GlobalCta (09) sits inside its own <Suspense> boundary, so its player parallax
    // lives inside GlobalCta itself to prevent GSAP mutating DOM attributes before hydration.
    import("./handoffs/index").then(({ initAboutHandoffs }) => {
      if (cancelled) return;
      cleanups.push(initAboutHandoffs(wrapper));
    });
  }

  return () => {
    cancelled = true;
    triggers.forEach((t) => t.kill());
    cleanups.forEach((fn) => fn());
  };
}
