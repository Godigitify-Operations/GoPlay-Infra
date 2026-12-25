import { gsap, SplitText } from "@/lib/gsap";

export type RevealContext = {
  mobile: boolean;
  el: HTMLElement;
};

export type RevealBuild = (
  tl: gsap.core.Timeline,
  q: (sel: string) => Element[],
  ctx: RevealContext,
) => void;

/** Adds a tween only when targets exist (avoids GSAP "target not found" warnings). */
export function add(
  tl: gsap.core.Timeline,
  targets: Element[],
  from: gsap.TweenVars,
  to: gsap.TweenVars,
  at: gsap.Position,
) {
  if (targets.length) tl.fromTo(targets, from, to, at);
}

export function splitHeading(
  tl: gsap.core.Timeline,
  q: (s: string) => Element[],
  at: gsap.Position = 0.1,
) {
  q('[data-reveal="heading"]').forEach((h) => {
    gsap.set(h, { opacity: 1 });
    const split = SplitText.create(h, {
      type: "lines",
      mask: "lines",
      linesClass: "reveal-line",
      autoSplit: true,
    });
    tl.fromTo(
      split.lines,
      { yPercent: 110 },
      { yPercent: 0, duration: 0.9, stagger: 0.08 },
      at,
    );
  });
}

/** House entrance order shared by all sections. */
export const defaultReveal: RevealBuild = (tl, q, { mobile }) => {
  const s = mobile ? 0.06 : 0.08;
  add(tl, q('[data-reveal="eyebrow"]'), { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.5 }, 0);
  add(tl, q('[data-reveal="eyebrow-line"]'), { scaleX: 0, transformOrigin: "0 50%" }, { scaleX: 1, duration: 0.6 }, 0);
  splitHeading(tl, q, 0.1);
  add(tl, q('[data-reveal="highlight"]'), { scaleX: 0, transformOrigin: "0 50%" }, { scaleX: 1, duration: 0.7 }, 0.6);
  add(tl, q('[data-reveal="text"]'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, stagger: s }, 0.3);
  add(tl, q('[data-reveal="card"]'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.9, stagger: s }, 0.4);
  add(tl, q('[data-reveal="image"]'), { opacity: 1, clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "expo.out", stagger: s }, 0.4);
  add(tl, q('[data-reveal="image"] img'), { scale: 1.15 }, { scale: 1, duration: 1.4, ease: "expo.out" }, 0.4);
  add(tl, q('[data-reveal="line"]'), { opacity: 1, scaleX: 0, transformOrigin: "0 50%" }, { scaleX: 1, duration: 0.8, stagger: s }, 0.4);
  add(tl, q('[data-reveal="draw"] path, [data-reveal="draw"] circle, [data-reveal="draw"] line'), { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.9, stagger: 0.02 }, 0.3);
  add(tl, q('[data-reveal="cta"]'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.1 }, 0.55);
  add(tl, q('[data-reveal="pop"]'), { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(2)", stagger: 0.06 }, 0.7);
};
