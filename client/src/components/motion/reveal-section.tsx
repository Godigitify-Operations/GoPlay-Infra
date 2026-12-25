"use client";

import { useRef, type ElementType, type ReactNode } from "react";

import type { RevealBuild } from "@/lib/motion/reveal-presets";
import { useReveal } from "@/lib/motion/use-reveal";

type RevealSectionProps = {
  children: ReactNode;
  className?: string;
  build?: RevealBuild;
  onLoad?: boolean;
  afterReveal?: () => void;
  as?: ElementType;
} & Record<string, unknown>;

export function RevealSection({
  children,
  className,
  build,
  onLoad,
  afterReveal,
  as: Tag = "section",
  ...rest
}: RevealSectionProps) {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref, { build, onLoad, afterReveal });

  return (
    <Tag ref={ref} data-reveal-section className={className} {...rest}>
      {children}
    </Tag>
  );
}
