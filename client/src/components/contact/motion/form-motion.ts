"use client";

import { getMotionMode } from "@/components/motion/motion-capabilities";
import { gsap } from "@/lib/gsap";

/** One-time soft yellow outline pulse when arriving via "Send a message ↓". */
export function pulseFormCard(el: HTMLElement | null) {
  if (!el || getMotionMode() === "reduced") return;
  gsap.killTweensOf(el, "boxShadow");
  gsap.fromTo(
    el,
    { boxShadow: "0 0 0 0px rgba(255, 204, 13, 0.72), 0 24px 60px -24px rgba(11, 22, 38, 0.14)" },
    {
      boxShadow: "0 0 0 8px rgba(255, 204, 13, 0), 0 24px 60px -24px rgba(11, 22, 38, 0.14)",
      duration: 0.85,
      ease: "power2.out",
      clearProps: "boxShadow",
    },
  );
}

/** Scales the check icon in when a chip becomes selected. */
export function popChipCheck(el: HTMLElement | null) {
  if (!el || getMotionMode() === "reduced") return;
  gsap.fromTo(
    el,
    { scale: 0 },
    { scale: 1, duration: 0.3, ease: "back.out(2)" },
  );
}

/** Gentle 3-cycle horizontal shake on validation error (skipped under Reduced motion). */
export function shakeField(el: HTMLElement | null) {
  if (!el || getMotionMode() === "reduced") return;
  gsap.killTweensOf(el, "x");
  gsap.fromTo(
    el,
    { x: -6 },
    {
      x: 0,
      duration: 0.3,
      ease: "elastic.out(1, 0.35)",
      clearProps: "transform",
    },
  );
}

/** Smoothly cross-fades the message textarea placeholder when "What do you need?" changes. */
export function crossfadePlaceholder(
  textarea: HTMLTextAreaElement | null,
  nextPlaceholder: string,
) {
  if (!textarea) return;
  if (getMotionMode() === "reduced") {
    textarea.placeholder = nextPlaceholder;
    return;
  }
  gsap.to(textarea, {
    opacity: 0.4,
    duration: 0.14,
    ease: "power1.out",
    onComplete: () => {
      textarea.placeholder = nextPlaceholder;
      gsap.to(textarea, { opacity: 1, duration: 0.2, ease: "power1.out" });
    },
  });
}

/** Animates the success card entrance (ring pulse, SVG tick draw, staggered copy). */
export function animateSuccessCard(root: HTMLElement | null) {
  if (!root || getMotionMode() === "reduced") return;

  const ring = root.querySelector<HTMLElement>("[data-success-ring]");
  const tick = root.querySelector<SVGPathElement>("[data-success-tick]");
  const items = root.querySelectorAll<HTMLElement>("[data-success-item]");

  gsap.fromTo(
    root,
    { opacity: 0, y: 12 },
    { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" },
  );

  if (ring) {
    gsap.fromTo(
      ring,
      { scale: 0.85, opacity: 0.9 },
      { scale: 1.45, opacity: 0, duration: 1.4, ease: "power2.out" },
    );
  }

  if (tick) {
    const len = tick.getTotalLength ? tick.getTotalLength() : 60;
    gsap.fromTo(
      tick,
      { strokeDasharray: len, strokeDashoffset: len },
      { strokeDashoffset: 0, duration: 0.6, delay: 0.12, ease: "power2.out" },
    );
  }

  if (items.length) {
    gsap.fromTo(
      items,
      { y: 14, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.5,
        stagger: 0.06,
        delay: 0.2,
        ease: "power3.out",
        clearProps: "transform,opacity",
      },
    );
  }
}
