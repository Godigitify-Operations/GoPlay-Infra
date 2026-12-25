"use client";

import { useGSAP } from "@gsap/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  LuArrowLeft,
  LuArrowRight,
  LuCheck,
  LuPlay,
} from "react-icons/lu";

import {
  groundBuildMeta,
  groundSystems,
  type GroundSurfaceKey,
} from "@/content/home";
import { gsap, MOTION, ScrollTrigger } from "@/lib/gsap";
import { add, defaultReveal } from "@/lib/motion/reveal-presets";
import { useReveal } from "@/lib/motion/use-reveal";
import { cn } from "@/lib/utils";

import { getLayerAnchors, LayerStack } from "./layer-stack";

const SURFACE_KEYS: readonly GroundSurfaceKey[] = ["turf", "court", "track"];

const blueprintBgStyle = {
  backgroundColor: "#F3F7FC",
  backgroundImage:
    "linear-gradient(to right, rgba(0,51,184,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,51,184,0.06) 1px, transparent 1px), linear-gradient(to right, rgba(0,51,184,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,51,184,0.03) 1px, transparent 1px)",
  backgroundSize: "80px 80px, 80px 80px, 16px 16px, 16px 16px",
} as const;

export function GroundBuild() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const stackWrapRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const autoTimerRef = useRef<number | null>(null);
  const autoStoppedRef = useRef(false);
  const isDesktopPinnedRef = useRef(false);
  const prevStepRef = useRef<number>(-1);
  const prevSurfaceRef = useRef<GroundSurfaceKey>("turf");

  const [surface, setSurface] = useState<GroundSurfaceKey>("turf");
  const [step, setStep] = useState<number>(groundSystems.turf.layers.length - 1);
  const [isDesktop, setIsDesktop] = useState(true);

  const currentSystem = groundSystems[surface];
  const totalLayers = currentSystem.layers.length;
  const activeLayer = currentSystem.layers[step] ?? currentSystem.layers[0];
  const anchors = useMemo(() => getLayerAnchors(surface), [surface]);
  const activeAnchor = anchors[step] ?? anchors[anchors.length - 1];

  const stopAutoPlay = useCallback(() => {
    autoStoppedRef.current = true;
    if (autoTimerRef.current !== null) {
      window.clearInterval(autoTimerRef.current);
      autoTimerRef.current = null;
    }
  }, []);

  const startMobileAutoPlay = useCallback(() => {
    if (autoStoppedRef.current) return;
    if (window.matchMedia(MOTION.desktopQuery).matches) return;
    if (window.matchMedia(MOTION.reducedQuery).matches) return;
    stopAutoPlay();
    autoStoppedRef.current = false;
    setStep(0);
    autoTimerRef.current = window.setInterval(() => {
      setStep((prev) => {
        const maxIdx = groundSystems[prevSurfaceRef.current].layers.length - 1;
        if (prev >= maxIdx) {
          stopAutoPlay();
          return maxIdx;
        }
        return prev + 1;
      });
    }, 1700);
  }, [stopAutoPlay]);

  useEffect(() => {
    const mq = window.matchMedia(MOTION.desktopQuery);
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      stopAutoPlay();
    };
  }, [stopAutoPlay]);

  useEffect(() => {
    const wrap = stackWrapRef.current;
    if (!wrap || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      const tagEl = tagRef.current;
      if (!tagEl) return;
      gsap.set(tagEl, {
        x: (activeAnchor.xPct / 100) * wrap.clientWidth,
        y: (activeAnchor.yPct / 100) * wrap.clientHeight,
      });
    });
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [activeAnchor.xPct, activeAnchor.yPct, isDesktop]);

  // Entrance reveal (runs once)
  useReveal(sectionRef, {
    build: (tl, q, ctx) => {
      defaultReveal(tl, q, ctx);
      add(
        tl,
        q('[data-gb="dim-line"]'),
        { scaleX: 0, transformOrigin: "50% 50%" },
        { scaleX: 1, duration: 0.75, ease: "power3.out" },
        0.35,
      );
      add(
        tl,
        q('[data-gb="switch"]'),
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" },
        0.3,
      );
      add(
        tl,
        q('[data-gb="stage"]'),
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" },
        0.35,
      );
    },
    afterReveal: () => {
      if (!window.matchMedia(MOTION.desktopQuery).matches) {
        startMobileAutoPlay();
      }
    },
  });

  // Desktop pinned scroll-driven build
  useGSAP(
    () => {
      const pinEl = pinRef.current;
      if (!pinEl) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop: MOTION.desktopQuery,
          motion: "(prefers-reduced-motion: no-preference)",
        },
        (ctx) => {
          const { desktop, motion } = ctx.conditions as {
            desktop: boolean;
            motion: boolean;
          };

          if (!desktop || !motion) {
            isDesktopPinnedRef.current = false;
            scrollTriggerRef.current = null;
            return;
          }

          isDesktopPinnedRef.current = true;
          const n = totalLayers;
          const scrollSpanPct = Math.max(240, n * 42);

          const st = ScrollTrigger.create({
            trigger: pinEl,
            start: "top 65px",
            end: `+=${scrollSpanPct}%`,
            pin: true,
            pinSpacing: true,
            scrub: 0.6,
            snap: {
              snapTo: n > 1 ? 1 / (n - 1) : 1,
              duration: { min: 0.18, max: 0.42 },
              ease: "power2.out",
            },
            onUpdate: (self) => {
              const nextIdx = Math.min(
                n - 1,
                Math.max(0, Math.round(self.progress * (n - 1))),
              );
              setStep((prev) => (prev === nextIdx ? prev : nextIdx));
            },
          });

          scrollTriggerRef.current = st;

          return () => {
            st.kill();
            scrollTriggerRef.current = null;
            isDesktopPinnedRef.current = false;
          };
        },
      );

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef, dependencies: [surface, totalLayers], revertOnUpdate: true },
  );

  // Layer drop / lift / outline / DrawSVG line animations whenever step or surface changes
  useGSAP(
    () => {
      const wrap = stackWrapRef.current;
      if (!wrap) return;

      const reduced = window.matchMedia(MOTION.reducedQuery).matches;
      const layerEls = wrap.querySelectorAll<SVGGElement>("[data-layer]");
      const outlineEls = wrap.querySelectorAll<SVGElement>("[data-outline]");
      const linePaths = wrap.querySelectorAll<SVGPathElement>("[data-lines] path");

      const surfaceChanged = prevSurfaceRef.current !== surface;
      const prevStep = surfaceChanged ? -1 : prevStepRef.current;
      prevSurfaceRef.current = surface;
      prevStepRef.current = step;

      if (surfaceChanged) {
        gsap.fromTo(
          wrap,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: reduced ? 0.01 : 0.35, ease: "power2.out" },
        );
      }

      if (reduced) {
        layerEls.forEach((el) => {
          gsap.set(el, { y: 0, opacity: 1 });
        });
        outlineEls.forEach((el, idx) => {
          gsap.set(el, { opacity: idx === step ? 1 : 0 });
        });
        if (linePaths.length) {
          gsap.set(linePaths, { drawSVG: "100%" });
        }
        return;
      }

      layerEls.forEach((el, idx) => {
        gsap.killTweensOf(el);
        if (idx <= step) {
          if (surfaceChanged || idx > prevStep) {
            const delay = surfaceChanged ? idx * 0.045 : 0;
            gsap.fromTo(
              el,
              { y: -140, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.78,
                delay,
                ease: "back.out(1.45)",
              },
            );
          } else {
            gsap.to(el, { y: 0, opacity: 1, duration: 0.25, ease: "power2.out" });
          }
        } else {
          gsap.to(el, {
            y: -140,
            opacity: 0,
            duration: 0.42,
            ease: "power2.in",
          });
        }
      });

      outlineEls.forEach((el, idx) => {
        gsap.to(el, {
          opacity: idx === step ? 1 : 0,
          duration: 0.28,
          ease: "power2.out",
        });
      });

      // Draw top playing lines when the final layer lands
      if (linePaths.length) {
        const isLastLayer = step === totalLayers - 1;
        gsap.killTweensOf(linePaths);
        if (isLastLayer) {
          gsap.fromTo(
            linePaths,
            { drawSVG: "0%" },
            {
              drawSVG: "100%",
              duration: 1.4,
              stagger: 0.05,
              delay: surfaceChanged ? 0.3 : 0.12,
              ease: "power2.out",
            },
          );
        } else {
          gsap.set(linePaths, { drawSVG: "0%" });
        }
      }

      // Move desktop pointer tag using transform only (no top/left layout animation)
      const tagEl = tagRef.current;
      if (tagEl) {
        const boxW = wrap.clientWidth;
        const boxH = wrap.clientHeight;
        const targetX = (activeAnchor.xPct / 100) * boxW;
        const targetY = (activeAnchor.yPct / 100) * boxH;
        if (reduced || surfaceChanged) {
          gsap.set(tagEl, { x: targetX, y: targetY });
        } else {
          gsap.to(tagEl, {
            x: targetX,
            y: targetY,
            duration: 0.45,
            ease: "power3.out",
          });
        }
      }
    },
    { scope: stageRef, dependencies: [surface, step, totalLayers, activeAnchor.xPct, activeAnchor.yPct] },
  );

  const goToStep = (targetIdx: number) => {
    const clamped = Math.max(0, Math.min(totalLayers - 1, targetIdx));
    stopAutoPlay();
    setStep(clamped);

    const st = scrollTriggerRef.current;
    if (isDesktopPinnedRef.current && st && totalLayers > 1) {
      const targetY = st.start + ((st.end - st.start) * clamped) / (totalLayers - 1);
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  const handleSurfaceChange = (nextKey: GroundSurfaceKey) => {
    if (nextKey === surface) return;
    stopAutoPlay();
    setSurface(nextKey);
    const nextMax = groundSystems[nextKey].layers.length - 1;
    setStep(nextMax);
  };

  const handleBuildAgain = () => {
    stopAutoPlay();
    const st = scrollTriggerRef.current;
    if (isDesktopPinnedRef.current && st) {
      setStep(0);
      window.scrollTo({ top: st.start, behavior: "smooth" });
      return;
    }

    // Fallback replay on non-pinned viewports
    setStep(0);
    let idx = 0;
    if (autoTimerRef.current !== null) {
      window.clearInterval(autoTimerRef.current);
    }
    autoTimerRef.current = window.setInterval(() => {
      idx += 1;
      if (idx >= totalLayers) {
        if (autoTimerRef.current !== null) {
          window.clearInterval(autoTimerRef.current);
          autoTimerRef.current = null;
        }
        return;
      }
      setStep(idx);
    }, 650);
  };

  const handleStepKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    idx: number,
  ) => {
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      goToStep(Math.min(totalLayers - 1, idx + 1));
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      goToStep(Math.max(0, idx - 1));
    } else if (event.key === "Home") {
      event.preventDefault();
      goToStep(0);
    } else if (event.key === "End") {
      event.preventDefault();
      goToStep(totalLayers - 1);
    }
  };

  return (
    <section
      ref={sectionRef}
      data-section="06"
      data-name="How a ground is built"
      data-theme="light"
      data-minute="30"
      data-reveal-section
      id="how-a-ground-is-built"
      aria-labelledby="ground-build-heading"
      className="relative overflow-x-clip border-b border-[#DDE6EB]"
      style={blueprintBgStyle}
    >
      <div
        ref={pinRef}
        className="mx-auto max-w-[1328px] px-5 py-10 md:px-10 md:py-10 lg:px-14"
      >
        {/* Header row */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[540px]">
            <span
              data-reveal="eyebrow"
              className="inline-flex items-center rounded-full border border-dashed border-[#0033B8]/45 bg-white/80 px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-[#0033B8] uppercase"
            >
              {groundBuildMeta.eyebrow}
            </span>

            <h2
              id="ground-build-heading"
              data-reveal="heading"
              className="mt-3 text-[32px] leading-[1.06] font-bold tracking-[-0.03em] text-[#142438] md:text-[42px]"
            >
              {groundBuildMeta.titleLine1}
              <br />
              {groundBuildMeta.titleLine2}
            </h2>

            {/* Engineering dimension line */}
            <div
              data-gb="dim-line"
              aria-hidden="true"
              className="mt-2.5 flex max-w-[400px] items-center gap-2.5"
            >
              <span className="h-3 w-[1.5px] shrink-0 bg-[#0033B8]" />
              <span className="h-[1px] flex-1 bg-[#0033B8]/65" />
              <span className="shrink-0 text-[11.5px] font-semibold tracking-[0.02em] text-[#0033B8]">
                {groundBuildMeta.dimensionLabel}
              </span>
              <span className="h-[1px] flex-1 bg-[#0033B8]/65" />
              <span className="h-3 w-[1.5px] shrink-0 bg-[#0033B8]" />
            </div>

            <p
              data-reveal="text"
              className="mt-2.5 text-[15px] leading-[1.55] text-[#4A5B73] md:text-[17px]"
            >
              {groundBuildMeta.sub}
            </p>
          </div>

          {/* Segmented surface switch */}
          <div
            data-gb="switch"
            role="group"
            aria-label="Choose a ground surface"
            className="inline-flex w-fit shrink-0 items-center rounded-[14px] border border-[#DDE6EB] bg-white p-1 shadow-[0_1px_2px_rgba(20,36,56,0.04)]"
          >
            {SURFACE_KEYS.map((key) => {
              const item = groundSystems[key];
              const active = key === surface;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSurfaceChange(key)}
                  className={cn(
                    "cursor-pointer rounded-[10px] px-3.5 py-2 text-[13.5px] font-semibold whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8] md:px-4 md:text-[14px]",
                    active
                      ? "bg-[#142438] text-white"
                      : "text-[#4A5B73] hover:text-[#142438]",
                  )}
                >
                  <span className="md:hidden">{item.shortLabel}</span>
                  <span className="hidden md:inline">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Body: Mobile shows Stage first, then Steps. Desktop shows Steps left, Stage right. */}
        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-[360px_1fr] lg:items-start lg:gap-7">
          {/* Step list (order-2 on mobile, order-1 on desktop) */}
          <div className="order-2 lg:order-1">
            <p className="mb-2.5 text-[13px] font-semibold text-[#4A5B73]">
              {currentSystem.forText}
            </p>

            <ol className="flex flex-col gap-1.5" aria-label="Ground build layers">
              {currentSystem.layers.map((layer, idx) => {
                const isCurrent = idx === step;
                const isDone = idx < step;

                return (
                  <li key={`${surface}-${layer.name}`}>
                    <button
                      type="button"
                      aria-current={isCurrent ? "step" : undefined}
                      onClick={() => goToStep(idx)}
                      onKeyDown={(e) => handleStepKeyDown(e, idx)}
                      className={cn(
                        "flex w-full cursor-pointer items-start gap-3 rounded-[14px] px-3 py-2 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]",
                        isCurrent
                          ? "border border-[#E5ECF4] bg-white py-3 shadow-[0_10px_28px_rgba(20,36,56,0.06)]"
                          : "border border-transparent hover:bg-white/60",
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12.5px] font-bold transition-colors duration-200",
                          isCurrent
                            ? "bg-[#FFCC0D] text-[#142438] shadow-[0_0_0_4px_rgba(255,204,13,0.22)]"
                            : isDone
                              ? "bg-[#1B9800] text-white"
                              : "border border-[#CBD6E2] bg-white text-[#4A5B73]",
                        )}
                      >
                        {idx + 1}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span
                          className={cn(
                            "block text-[14.5px] leading-[1.35] font-semibold",
                            isCurrent ? "text-[#142438]" : "text-[#142438]/90",
                          )}
                        >
                          {layer.name}
                        </span>

                        {isCurrent ? (
                          <span className="mt-1 block">
                            <span className="block text-[13.5px] leading-[1.45] text-[#4A5B73]">
                              {layer.text}
                            </span>
                            <span className="mt-1.5 inline-flex items-start gap-1.5 text-[12.5px] font-semibold text-[#1B9800]">
                              <LuCheck
                                className="mt-0.5 h-3.5 w-3.5 shrink-0"
                                strokeWidth={2.6}
                                aria-hidden="true"
                              />
                              <span>We check {layer.check.charAt(0).toLowerCase()}{layer.check.slice(1)}</span>
                            </span>
                          </span>
                        ) : null}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Blueprint stage card (order-1 on mobile, order-2 on desktop) */}
          <div
            ref={stageRef}
            data-gb="stage"
            className="relative order-1 flex h-[370px] flex-col overflow-hidden rounded-[24px] border border-[#D6E1EC] p-4 shadow-[0_12px_36px_rgba(20,36,56,0.06)] sm:h-[420px] md:rounded-[28px] md:p-5 lg:order-2 lg:h-[470px]"
            style={blueprintBgStyle}
          >
            {/* Stage top bar */}
            <div className="relative z-10 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-[0.12em] text-[#4A5B73] uppercase">
                  Layer {step + 1} of {totalLayers}
                </p>
                <p className="truncate text-[17px] leading-[1.25] font-bold text-[#142438] md:text-[18px]">
                  {activeLayer.name}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <span className="hidden text-[12px] font-medium text-[#4A5B73] md:inline">
                  Not to scale
                </span>

                <button
                  type="button"
                  aria-label="Previous layer"
                  disabled={step === 0}
                  onClick={() => goToStep(step - 1)}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#DDE6EB] bg-white text-[#142438] transition-colors hover:border-[#0033B8] hover:text-[#0033B8] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <LuArrowLeft className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  aria-label="Next layer"
                  disabled={step === totalLayers - 1}
                  onClick={() => goToStep(step + 1)}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#DDE6EB] bg-white text-[#142438] transition-colors hover:border-[#0033B8] hover:text-[#0033B8] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <LuArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={handleBuildAgain}
                  className="hidden h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#0033B8] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#002892] md:inline-flex"
                >
                  <LuPlay className="h-3 w-3 fill-current" aria-hidden="true" />
                  <span>Build again</span>
                </button>
              </div>
            </div>

            {/* Isometric stack canvas */}
            <div className="relative flex min-h-0 flex-1 items-center justify-center">
              <div
                ref={stackWrapRef}
                className="relative aspect-[760/600] h-full max-h-[385px] w-auto max-w-full"
              >
                <LayerStack surface={surface} activeStep={step} />

                {/* Desktop animated Ink tag pill pointing to active layer */}
                {isDesktop ? (
                  <div
                    ref={tagRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 left-0 hidden will-change-transform lg:block"
                  >
                    <div
                      className="flex items-center"
                      style={{ transform: "translate(-5px, -50%)" }}
                    >
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#FFCC0D] ring-[3px] ring-[#FFCC0D]/30" />
                      <span className="h-[1.5px] w-6 shrink-0 bg-[#142438]/75" />
                      <span className="rounded-full bg-[#142438] px-3 py-1.5 text-[12px] font-semibold whitespace-nowrap text-white shadow-[0_8px_20px_rgba(20,36,56,0.22)]">
                        {activeLayer.name}
                      </span>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            {/* Bottom progress dashes */}
            <div
              className="relative z-10 flex items-center gap-1.5"
              aria-hidden="true"
            >
              {currentSystem.layers.map((_, idx) => {
                const isCurrent = idx === step;
                const isDone = idx < step;
                return (
                  <span
                    key={idx}
                    className={cn(
                      "h-[4px] rounded-full transition-all duration-300",
                      isCurrent
                        ? "w-7 bg-[#0033B8]"
                        : isDone
                          ? "w-3.5 bg-[#1B9800]"
                          : "w-3.5 bg-[#CBD6E2]",
                    )}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Polite screen reader announcement */}
        <p className="sr-only" aria-live="polite">
          Layer {step + 1} of {totalLayers}: {activeLayer.name}
        </p>
      </div>
    </section>
  );
}
