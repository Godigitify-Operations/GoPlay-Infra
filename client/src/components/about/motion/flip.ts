"use client";

import { gsap } from "@/lib/gsap";

type FlipCloneOptions = {
  duration?: number;
  ease?: string;
  startRadius?: string;
  endRadius?: string;
  onStart?: () => void;
  onComplete?: () => void;
};

/**
 * Tiny fixed-position FLIP helper:
 * measures `outEl` and `inEl`, spawns an aria-hidden fixed clone over `outEl`,
 * animates transform + opacity + borderRadius to `inEl`, then cleans up.
 */
export function flipClone(
  outEl: HTMLElement | null,
  inEl: HTMLElement | null,
  opts: FlipCloneOptions = {},
): (() => void) | null {
  if (typeof window === "undefined" || !outEl || !inEl) return null;

  const fromRect = outEl.getBoundingClientRect();
  const toRect = inEl.getBoundingClientRect();
  if (
    fromRect.width < 8 ||
    fromRect.height < 8 ||
    toRect.width < 8 ||
    toRect.height < 8
  ) {
    return null;
  }

  // Extract visual source (supports <img> directly or element containing an <img>).
  const sourceImg =
    outEl instanceof HTMLImageElement
      ? outEl
      : outEl.querySelector<HTMLImageElement>("img");
  if (!sourceImg?.currentSrc && !sourceImg?.src) return null;

  const clone = document.createElement("div");
  clone.setAttribute("aria-hidden", "true");
  clone.style.position = "fixed";
  clone.style.left = `${fromRect.left}px`;
  clone.style.top = `${fromRect.top}px`;
  clone.style.width = `${fromRect.width}px`;
  clone.style.height = `${fromRect.height}px`;
  clone.style.borderRadius = opts.startRadius ?? "16px";
  clone.style.overflow = "hidden";
  clone.style.pointerEvents = "none";
  clone.style.zIndex = "45";
  clone.style.willChange = "transform, opacity";
  clone.style.transformOrigin = "top left";
  clone.style.boxShadow = "0 20px 50px rgba(11, 22, 38, 0.22)";

  const img = document.createElement("img");
  img.src = sourceImg.currentSrc || sourceImg.src;
  img.alt = "";
  img.style.width = "100%";
  img.style.height = "100%";
  img.style.objectFit = "cover";
  img.style.objectPosition = "center";
  clone.appendChild(img);

  document.body.appendChild(clone);
  opts.onStart?.();

  const dx = toRect.left - fromRect.left;
  const dy = toRect.top - fromRect.top;
  const sx = toRect.width / fromRect.width;
  const sy = toRect.height / fromRect.height;

  const tl = gsap.timeline({
    onComplete: () => {
      clone.remove();
      opts.onComplete?.();
    },
  });

  tl.to(clone, {
    x: dx,
    y: dy,
    scaleX: sx,
    scaleY: sy,
    borderRadius: opts.endRadius ?? "24px",
    duration: opts.duration ?? 0.65,
    ease: opts.ease ?? "power2.inOut",
  }).to(
    clone,
    {
      opacity: 0,
      duration: 0.22,
      ease: "power2.out",
    },
    "-=0.14",
  );

  return () => {
    tl.kill();
    clone.remove();
  };
}
