"use client";

export type MotionMode = "full" | "light" | "reduced";

export const isReduced = (): boolean => {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

export const isFull = (): boolean => {
  if (typeof window === "undefined") return false;
  return (
    !isReduced() &&
    window.matchMedia("(pointer: fine) and (min-width: 1024px)").matches
  );
};

export const isLight = (): boolean => {
  if (typeof window === "undefined") return false;
  return !isReduced() && !isFull();
};

export const getMotionMode = (): MotionMode => {
  if (isReduced()) return "reduced";
  if (isFull()) return "full";
  return "light";
};

/**
 * Watches resize (debounced 200ms) and prefers-reduced-motion changes.
 * Fires `onChange` only when the resolved MotionMode actually changes.
 */
export function subscribeMotionMode(
  onChange: (mode: MotionMode) => void,
): () => void {
  if (typeof window === "undefined") return () => {};

  let current = getMotionMode();
  let timer = 0;

  const check = () => {
    const next = getMotionMode();
    if (next !== current) {
      current = next;
      onChange(next);
    }
  };

  const onResize = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(check, 200);
  };

  const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const desktopMq = window.matchMedia("(pointer: fine) and (min-width: 1024px)");

  window.addEventListener("resize", onResize, { passive: true });
  reducedMq.addEventListener("change", check);
  desktopMq.addEventListener("change", check);

  return () => {
    window.clearTimeout(timer);
    window.removeEventListener("resize", onResize);
    reducedMq.removeEventListener("change", check);
    desktopMq.removeEventListener("change", check);
  };
}
