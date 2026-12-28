"use client";

import { gsap, ScrollTrigger } from "@/lib/gsap";

export type FlipCloneOptions = {
  duration?: number;
  ease?: string;
  startRadius?: string;
  endRadius?: string;
  zIndex?: number;
  onStart?: () => void;
  onComplete?: () => void;
};

/** Select a handoff element by space-separated token (e.g. "02-03:out"). */
export function findHandoffEl(
  wrapper: HTMLElement,
  token: string,
): HTMLElement | null {
  return wrapper.querySelector<HTMLElement>(`[data-handoff~="${token}"]`);
}

function buildImageClone(
  outEl: HTMLElement,
  fromRect: DOMRect,
  startRadius: string,
  zIndex: number,
): HTMLElement | null {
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
  clone.style.borderRadius = startRadius;
  clone.style.overflow = "hidden";
  clone.style.pointerEvents = "none";
  clone.style.zIndex = String(zIndex);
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

  return clone;
}

/**
 * Fixed-position timed FLIP helper:
 * measures `outEl` and `inEl` at trigger time, spawns an aria-hidden fixed clone
 * over `outEl`, animates transform + opacity + borderRadius to `inEl`, then cleans up.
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

  const clone = buildImageClone(
    outEl,
    fromRect,
    opts.startRadius ?? "16px",
    opts.zIndex ?? 45,
  );
  if (!clone) return null;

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

export type ScrubbedFlipOptions = {
  trigger: HTMLElement;
  start: string;
  end: string;
  startRadius?: string;
  endRadius?: string;
  scrub?: number;
  zIndex?: number;
};

/**
 * Scrubbed fixed-position FLIP clone driven by ScrollTrigger progress (0 -> 1).
 * Measures only when created / refreshed — never per frame.
 */
export function createScrubbedFlip(
  outEl: HTMLElement | null,
  inEl: HTMLElement | null,
  opts: ScrubbedFlipOptions,
): (() => void) | null {
  if (typeof window === "undefined" || !outEl || !inEl) return null;

  let clone: HTMLElement | null = null;
  let fromRect: DOMRect | null = null;
  let toRect: DOMRect | null = null;

  const measure = () => {
    fromRect = outEl.getBoundingClientRect();
    toRect = inEl.getBoundingClientRect();
  };

  const ensureClone = () => {
    if (clone) return clone;
    measure();
    if (
      !fromRect ||
      fromRect.width < 8 ||
      fromRect.height < 8 ||
      !toRect ||
      toRect.width < 8 ||
      toRect.height < 8
    ) {
      return null;
    }
    clone = buildImageClone(
      outEl,
      fromRect,
      opts.startRadius ?? "24px",
      opts.zIndex ?? 45,
    );
    if (clone) document.body.appendChild(clone);
    return clone;
  };

  const removeClone = () => {
    if (clone) {
      clone.remove();
      clone = null;
    }
  };

  const st = ScrollTrigger.create({
    trigger: opts.trigger,
    start: opts.start,
    end: opts.end,
    scrub: opts.scrub ?? 0.6,
    onToggle: (self) => {
      if (self.isActive) ensureClone();
      else removeClone();
    },
    onUpdate: (self) => {
      const el = ensureClone();
      if (!el || !fromRect || !toRect) return;
      const p = self.progress;
      const dx = (toRect.left - fromRect.left) * p;
      const dy = (toRect.top - fromRect.top) * p;
      const sx = 1 + (toRect.width / fromRect.width - 1) * p;
      const sy = 1 + (toRect.height / fromRect.height - 1) * p;
      const opacity = p > 0.86 ? 1 - (p - 0.86) / 0.14 : 1;
      el.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`;
      el.style.opacity = String(opacity);
      el.style.borderRadius =
        p < 0.5 ? (opts.startRadius ?? "24px") : (opts.endRadius ?? "18px");
    },
    onRefresh: () => {
      if (clone) measure();
    },
  });

  return () => {
    st.kill();
    removeClone();
  };
}
