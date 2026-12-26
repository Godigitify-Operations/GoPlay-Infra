"use client";

import { useEffect, useRef } from "react";

import { initAboutMotion } from "./about-motion";

/**
 * Clean motion wrapper for the About page ("One continuous build").
 * No side line, no progress pill, no extra overlays.
 */
export function AboutMotionShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    return initAboutMotion(wrapper);
  }, []);

  return (
    <div ref={wrapperRef} className="relative">
      {children}
    </div>
  );
}
