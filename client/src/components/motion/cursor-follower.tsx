"use client";

import { useEffect, useRef, useState } from "react";

import { gsap, MOTION } from "@/lib/gsap";

export function CursorFollower() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(false);
  const [label, setLabel] = useState("");
  const [active, setActive] = useState(false);

  useEffect(() => {
    const canHover = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia(MOTION.reducedQuery).matches;
    if (!canHover || reduced) return;

    const el = cursorRef.current;
    if (!el) return;

    const xTo = gsap.quickTo(el, "x", { duration: 0.24, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.24, ease: "power3.out" });
    const scaleTo = gsap.quickTo(el, "scale", { duration: 0.18, ease: "power2.out" });

    const onMove = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      if (!activeRef.current) {
        activeRef.current = true;
        setActive(true);
      }

      const target = e.target as HTMLElement | null;
      const cursorTarget = target?.closest<HTMLElement>("[data-cursor]");
      const nextLabel = cursorTarget?.dataset.cursor ?? "";
      setLabel((prev) => (prev === nextLabel ? prev : nextLabel));
    };

    const onDown = () => scaleTo(0.82);
    const onUp = () => scaleTo(1);

    const onLeave = () => {
      activeRef.current = false;
      setActive(false);
      setLabel("");
      scaleTo(1);
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const hasLabel = label.length > 0;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-50 hidden -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-[width,height,background-color,opacity] duration-200 ease-out lg:flex"
      style={{
        width: hasLabel ? 76 : 12,
        height: hasLabel ? 76 : 12,
        opacity: active ? 1 : 0,
        backgroundColor: hasLabel ? "#0033B8" : "#142438",
        boxShadow: hasLabel ? "0 8px 24px rgba(0, 51, 184, 0.28)" : "none",
      }}
    >
      <span
        className="text-[12px] font-semibold tracking-wide text-white uppercase transition-opacity duration-150"
        style={{ opacity: hasLabel ? 1 : 0 }}
      >
        {label}
      </span>
    </div>
  );
}
