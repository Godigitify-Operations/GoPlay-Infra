"use client";

import type { RefObject } from "react";
import { useGSAP } from "@gsap/react";

import { gsap, ScrollTrigger } from "@/lib/gsap";

import { defaultReveal, type RevealBuild } from "./reveal-presets";

type Options = {
  build?: RevealBuild;
  start?: string;
  onLoad?: boolean;
  afterReveal?: () => void;
};

declare global {
  interface Window {
    __revealReady?: boolean;
  }
}

export function useReveal(
  scope: RefObject<HTMLElement | null>,
  opts: Options = {},
) {
  useGSAP(
    () => {
      const el = scope.current;
      if (!el) return;
      window.__revealReady = true;

      const mm = gsap.matchMedia();

      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          mobile: "(max-width: 767px)",
        },
        (ctx) => {
          const conditions = ctx.conditions as {
            motion: boolean;
            mobile: boolean;
          };

          if (!conditions.motion) {
            el.dataset.revealed = "done";
            return;
          }

          const q = gsap.utils.selector(el);
          const tl = gsap.timeline({
            paused: true,
            defaults: { ease: "power3.out", duration: 0.8 },
            onStart: () => {
              el.dataset.revealed = "playing";
            },
            onComplete: () => {
              el.dataset.revealed = "done";
              opts.afterReveal?.();
            },
          });

          (opts.build ?? defaultReveal)(tl, q, {
            mobile: conditions.mobile,
            el,
          });

          const play = () => {
            el.dataset.revealed = "playing";
            tl.play();
          };
          const finish = () => {
            el.dataset.revealed = "done";
            tl.progress(1);
          };

          if (opts.onLoad) {
            const loaderOn =
              document.documentElement.classList.contains("loader-on");
            if (loaderOn) {
              window.addEventListener("goplay:loader-done", play, { once: true });
            } else {
              requestAnimationFrame(play);
            }
            return;
          }

          const st = ScrollTrigger.create({
            trigger: el,
            start: opts.start ?? (conditions.mobile ? "top 75%" : "top 68%"),
            end: "bottom top",
            once: true,
            onEnter: play,
            onLeave: finish,
            fastScrollEnd: true,
          });

          // Only jump straight to final state if already genuinely scrolled above the viewport.
          if (el.getBoundingClientRect().bottom < 0) {
            finish();
          } else {
            requestAnimationFrame(() => {
              st.refresh();
            });
          }
        },
      );
    },
    { scope },
  );
}
