"use client";

import { useEffect, useRef, useState } from "react";
import { LuArrowUp } from "react-icons/lu";

import { scrollToTop } from "@/components/motion/smooth-scroll";
import { footerCopy } from "@/content/footer";
import { gsap, MOTION } from "@/lib/gsap";

export function FooterStripesAndReveal({
  children,
}: {
  children: React.ReactNode;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [routeTick, setRouteTick] = useState(0);

  useEffect(() => {
    const onRoute = () => setRouteTick((t) => t + 1);
    window.addEventListener("goplay:route-change", onRoute);
    return () => window.removeEventListener("goplay:route-change", onRoute);
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (window.matchMedia(MOTION.reducedQuery).matches) return;

    const q = gsap.utils.selector(el);
    const stripes = q('[data-ft="stripe"]');
    const reveals = q('[data-ft="reveal"]');
    const cols = q('[data-ft="col"]');

    let played = false;
    const tl = gsap.timeline({ paused: true });

    if (stripes.length) {
      gsap.set(stripes, { scaleX: 0, transformOrigin: "0% 50%" });
      tl.to(
        stripes,
        { scaleX: 1, duration: 0.55, stagger: 0.08, ease: "power3.out" },
        0,
      );
    }
    if (reveals.length) {
      gsap.set(reveals, { y: 20, opacity: 0 });
      tl.to(
        reveals,
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
        0.1,
      );
    }
    if (cols.length) {
      gsap.set(cols, { y: 18, opacity: 0 });
      tl.to(
        cols,
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.07,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
        0.25,
      );
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (played) return;
        if (entries.some((entry) => entry.isIntersecting)) {
          played = true;
          tl.play();
          observer.disconnect();
        }
      },
      { threshold: 0.18 },
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      tl.kill();
    };
  }, [routeTick]);

  return <div ref={wrapRef}>{children}</div>;
}

export function FooterSignOff() {
  const signRef = useRef<HTMLDivElement>(null);
  const ballRef = useRef<HTMLSpanElement>(null);
  const shadowRef = useRef<HTMLSpanElement>(null);
  const word1Ref = useRef<HTMLSpanElement>(null);
  const word2Ref = useRef<HTMLSpanElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const [routeTick, setRouteTick] = useState(0);

  useEffect(() => {
    const onRoute = () => setRouteTick((t) => t + 1);
    window.addEventListener("goplay:route-change", onRoute);
    return () => window.removeEventListener("goplay:route-change", onRoute);
  }, []);

  const playRoll = (delay = 0) => {
    const ball = ballRef.current;
    const shadow = shadowRef.current;
    if (!ball) return;

    if (window.matchMedia(MOTION.reducedQuery).matches) {
      gsap.fromTo(
        ball,
        { x: 0 },
        { x: -6, duration: 0.1, yoyo: true, repeat: 1, ease: "sine.inOut" },
      );
      return;
    }

    gsap.killTweensOf(ball);
    if (shadow) gsap.killTweensOf(shadow);

    const tl = gsap.timeline({ delay });
    tl.fromTo(
      ball,
      { x: "4.2em", rotation: 1440, autoAlpha: 0 },
      {
        x: "-0.05em",
        rotation: -14,
        autoAlpha: 1,
        duration: 1.25,
        ease: "power3.out",
      },
      0,
    ).to(
      ball,
      { x: 0, rotation: 0, duration: 0.25, ease: "sine.inOut" },
      1.25,
    );

    if (shadow) {
      tl.fromTo(
        shadow,
        { x: "4.2em", autoAlpha: 0 },
        { x: "-0.05em", autoAlpha: 0.55, duration: 1.25, ease: "power3.out" },
        0,
      ).to(
        shadow,
        { x: 0, autoAlpha: 0.45, duration: 0.25, ease: "sine.inOut" },
        1.25,
      );
    }
  };

  useEffect(() => {
    const root = signRef.current;
    if (!root) return;
    if (window.matchMedia(MOTION.reducedQuery).matches) return;

    const word1 = word1Ref.current;
    const word2 = word2Ref.current;
    const line = lineRef.current;
    const ball = ballRef.current;
    const shadow = shadowRef.current;

    let played = false;
    const tl = gsap.timeline({ paused: true });

    if (word1) {
      gsap.set(word1, { yPercent: 108 });
      tl.to(word1, { yPercent: 0, duration: 0.85, ease: "power3.out" }, 0);
    }
    if (word2) {
      gsap.set(word2, { yPercent: 108 });
      tl.to(word2, { yPercent: 0, duration: 0.85, ease: "power3.out" }, 0.13);
    }
    if (line) {
      gsap.set(line, { scaleX: 0, transformOrigin: "0% 50%" });
      tl.to(line, { scaleX: 1, duration: 1.15, ease: "power2.out" }, 0.05);
    }
    if (ball) {
      gsap.set(ball, { x: "4.2em", rotation: 1440, autoAlpha: 0 });
    }
    if (shadow) {
      gsap.set(shadow, { x: "4.2em", autoAlpha: 0 });
    }

    // Trigger ONLY when at least 55% of the actual "Let's play." sign-off is visible in the viewport.
    const observer = new IntersectionObserver(
      (entries) => {
        if (played) return;
        if (entries.some((entry) => entry.isIntersecting)) {
          played = true;
          tl.play();
          playRoll(0.35);
          observer.disconnect();
        }
      },
      { threshold: 0.55 },
    );

    observer.observe(root);

    return () => {
      observer.disconnect();
      tl.kill();
      if (ball) gsap.killTweensOf(ball);
      if (shadow) gsap.killTweensOf(shadow);
    };
  }, [routeTick]);

  return (
    <div ref={signRef} className="relative isolate mt-10 pt-4 pb-6 md:mt-14 md:pb-8">
      <div
        aria-label="Let's play."
        className="relative flex flex-wrap items-baseline text-[104px] leading-[0.94] font-extrabold tracking-[-0.055em] text-white sm:text-[148px] md:text-[184px] lg:text-[220px] xl:text-[246px]"
      >
        <span
          aria-hidden="true"
          className="relative z-10 -mb-[0.06em] overflow-hidden pr-[0.22em] pb-[0.06em]"
        >
          <span ref={word1Ref} className="inline-block will-change-transform">
            Let&rsquo;s
          </span>
        </span>

        {/* Force two lines on mobile */}
        <span aria-hidden="true" className="w-full sm:hidden" />

        <span
          aria-hidden="true"
          className="relative z-10 -mb-[0.26em] overflow-hidden pb-[0.26em]"
        >
          <span ref={word2Ref} className="inline-block will-change-transform">
            play
          </span>
        </span>

        {/* Ball full stop + edge-to-edge baseline ground line */}
        <span className="relative ml-[0.04em] inline-flex items-baseline">
          <span
            ref={lineRef}
            aria-hidden="true"
            className="pointer-events-none absolute right-[-3000px] bottom-[-1px] left-[-3000px] z-0 h-[2px] bg-white/12"
          />

          <button
            type="button"
            onClick={() => playRoll(0)}
            aria-label="Kick the ball again"
            className="relative z-10 inline-flex cursor-pointer items-center justify-center rounded-full focus-visible:outline-[3px] focus-visible:outline-offset-6 focus-visible:outline-[#00A9E0]"
          >
            {/* Moving shadow */}
            <span
              ref={shadowRef}
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-[0.02em] left-1/2 h-[0.04em] w-[0.17em] -translate-x-1/2 rounded-full bg-black/55 blur-[3px]"
            />

            {/* Yellow tennis/sport ball */}
            <span
              ref={ballRef}
              aria-hidden="true"
              className="relative block size-[0.19em] overflow-hidden rounded-full will-change-transform"
              style={{
                background:
                  "radial-gradient(circle at 35% 30%, #FFE372 0%, #FFCC0D 52%, #D9A200 100%)",
              }}
            >
              <svg
                viewBox="0 0 40 40"
                className="h-full w-full"
                fill="none"
              >
                <path
                  d="M7 6 C18 14, 18 26, 7 34"
                  stroke="#FFFFFF"
                  strokeWidth="2.4"
                  opacity="0.88"
                />
                <path
                  d="M33 6 C22 14, 22 26, 33 34"
                  stroke="#FFFFFF"
                  strokeWidth="2.4"
                  opacity="0.88"
                />
              </svg>
            </span>
          </button>
        </span>
      </div>

      <p
        aria-hidden="true"
        className="mt-1 text-right text-[12px] font-medium text-[#5E728A]"
      >
        {footerCopy.tapBallHint}
      </p>
    </div>
  );
}

export function BackToTopButton() {
  const handleBackToTop = () => {
    scrollToTop();
    const skipTarget =
      document.querySelector<HTMLElement>("header a, main, body");
    skipTarget?.focus({ preventScroll: true });
  };

  return (
    <button
      type="button"
      onClick={handleBackToTop}
      aria-label="Back to top"
      className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/18 bg-transparent text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FFCC0D] hover:bg-[#FFCC0D] hover:text-[#142438] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#00A9E0]"
    >
      <LuArrowUp className="h-4.5 w-4.5" aria-hidden="true" />
    </button>
  );
}
