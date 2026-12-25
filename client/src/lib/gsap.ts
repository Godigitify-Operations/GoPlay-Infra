"use client";

import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { Flip } from "gsap/Flip";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

if (typeof window !== "undefined") {
  gsap.registerPlugin(
    CustomEase,
    ScrollTrigger,
    SplitText,
    DrawSVGPlugin,
    MotionPathPlugin,
    Flip,
  );
}

export const MOTION = {
  ease: {
    enter: "power3.out",
    scrub: "power2.inOut",
    big: "expo.out",
    pop: "back.out(2)",
  },
  duration: {
    ui: 0.3,
    text: 0.9,
    section: 1.1,
    stagger: 0.07,
  },
  reducedQuery: "(prefers-reduced-motion: reduce)",
  desktopQuery: "(min-width: 1024px)",
} as const;

export {
  gsap,
  CustomEase,
  ScrollTrigger,
  SplitText,
  DrawSVGPlugin,
  MotionPathPlugin,
  Flip,
};

