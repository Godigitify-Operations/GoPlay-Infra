"use client";

import { useGSAP } from "@gsap/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LuCheck, LuPause, LuPlay } from "react-icons/lu";

import { howWeWorkMeta, workStages } from "@/content/about";
import { gsap, MOTION } from "@/lib/gsap";
import { useReveal } from "@/lib/motion/use-reveal";
import { cn } from "@/lib/utils";

import { GroundStage } from "./ground-stage";

const AUTO_MS = 5000;

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia(MOTION.reducedQuery);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getReducedMotionSnapshot() {
  return window.matchMedia(MOTION.reducedQuery).matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

export function HowWeWork() {
  const sectionRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const prefersReduced = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  const [activeIdx, setActiveIdx] = useState(0);
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const [inView, setInView] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [focusInside, setFocusInside] = useState(false);
  const [cycleToken, setCycleToken] = useState(0);

  const paused = userPaused ?? prefersReduced;
  const stage = workStages[activeIdx] ?? workStages[0];
  const autoplayRunning = !paused && inView && !hovering && !focusInside;

  // Track visibility (autoplay runs only while section is in view)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries[0].isIntersecting),
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // 5s autoplay timer
  useEffect(() => {
    if (!autoplayRunning) return;
    const timer = window.setTimeout(() => {
      setActiveIdx((prev) => (prev + 1) % workStages.length);
      setCycleToken((t) => t + 1);
    }, AUTO_MS);
    return () => window.clearTimeout(timer);
  }, [activeIdx, autoplayRunning, cycleToken]);

  // Entrance reveal (once per page view, start "top 85%")
  useReveal(sectionRef, {
    build: (tl, q) => {
      const pill = q('[data-hww="pill"]');
      const heading = q('[data-hww="heading"]');
      const sub = q('[data-hww="sub"]');
      const roof = q('[data-hww="roof"]');
      const chimney = q('[data-hww="chimney"]');
      const tabs = q('[data-hww="tabs"]');
      const scene = q('[data-hww="scene"]');
      const panel = q('[data-hww="panel"]');

      if (pill.length) {
        tl.fromTo(
          pill,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" },
          0,
        );
      }
      if (heading.length) {
        tl.fromTo(
          heading,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
          0.12,
        );
      }
      if (sub.length) {
        tl.fromTo(
          sub,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" },
          0.28,
        );
      }
      if (roof.length) {
        tl.fromTo(
          roof,
          { drawSVG: "0%" },
          { drawSVG: "100%", duration: 0.95, ease: "power2.inOut" },
          0.5,
        );
      }
      if (chimney.length) {
        tl.fromTo(
          chimney,
          { drawSVG: "0%" },
          { drawSVG: "100%", duration: 0.35, ease: "power2.out" },
          1.2,
        );
      }
      if (tabs.length) {
        tl.fromTo(
          tabs,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" },
          0.38,
        );
      }
      if (scene.length) {
        tl.fromTo(
          scene,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.65, ease: "power3.out" },
          0.46,
        );
      }
      if (panel.length) {
        tl.fromTo(
          panel,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.65, ease: "power3.out" },
          0.54,
        );
      }
    },
  });

  // Panel lines gently rise on stage switch
  useGSAP(
    () => {
      const panel = panelRef.current;
      if (!panel) return;
      if (window.matchMedia(MOTION.reducedQuery).matches) return;
      const items = panel.querySelectorAll("[data-hww-in]");
      if (!items.length) return;
      gsap.fromTo(
        items,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.38,
          stagger: 0.05,
          ease: "power3.out",
        },
      );
    },
    { scope: panelRef, dependencies: [activeIdx] },
  );

  const selectStage = (idx: number) => {
    const normalized = (idx + workStages.length) % workStages.length;
    setActiveIdx(normalized);
    setUserPaused(true);
    setCycleToken((t) => t + 1);
  };

  const togglePlay = () => {
    const next = !paused;
    setUserPaused(next);
    if (!next) setCycleToken((t) => t + 1);
  };

  const onTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number,
  ) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = (idx + 1) % workStages.length;
      tabRefs.current[next]?.focus();
      selectStage(next);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = (idx - 1 + workStages.length) % workStages.length;
      tabRefs.current[prev]?.focus();
      selectStage(prev);
    } else if (e.key === "Home") {
      e.preventDefault();
      tabRefs.current[0]?.focus();
      selectStage(0);
    } else if (e.key === "End") {
      e.preventDefault();
      const last = workStages.length - 1;
      tabRefs.current[last]?.focus();
      selectStage(last);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="how-we-work"
      data-section="03"
      data-name="How we work"
      data-theme="light"
      data-thread="03"
      data-reveal-section
      aria-labelledby="about-hww-heading"
      onFocusCapture={() => setFocusInside(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setFocusInside(false);
        }
      }}
      className="overflow-x-clip bg-white py-10 lg:py-12"
    >
      <div className="mx-auto max-w-[1328px] px-5 md:px-10 lg:px-14">
        {/* Header row */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.35fr_0.9fr] lg:items-end lg:gap-12">
          <div>
            <p
              data-hww="pill"
              className="inline-flex items-center gap-2 rounded-full bg-[#F1F5F9] px-3.5 py-1 text-[12px] font-bold tracking-[0.06em] text-[#142438]"
            >
              <span className="text-[#0033B8]">{howWeWorkMeta.number}</span>
              <span>{howWeWorkMeta.eyebrow}</span>
            </p>

            <h2
              id="about-hww-heading"
              data-hww="heading"
              className="mt-3 text-[32px] leading-[1.06] font-extrabold tracking-[-0.035em] text-[#142438] sm:text-[38px] lg:text-[44px]"
            >
              <span className="block">{howWeWorkMeta.line1}</span>
              <span className="mt-[0.38em] block">
                {howWeWorkMeta.line2Prefix}
                <span className="relative inline-block">
                  {/* Sun Yellow roof chevron + chimney drawn directly over "roof" */}
                  <svg
                    data-thread-anchor="03"
                    viewBox="0 0 120 44"
                    aria-hidden="true"
                    fill="none"
                    className="pointer-events-none absolute -top-[0.48em] -left-[8%] h-[0.52em] w-[116%] overflow-visible"
                  >
                    <path
                      data-hww="roof"
                      pathLength={100}
                      d="M4 38 L60 10 L116 38"
                      stroke="#FFCC0D"
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      data-hww="chimney"
                      pathLength={100}
                      d="M92 25 V9"
                      stroke="#FFCC0D"
                      strokeWidth="8"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span>{howWeWorkMeta.line2Roof}</span>
                </span>
                .
              </span>
            </h2>
          </div>

          <p
            data-hww="sub"
            className="max-w-[440px] text-[15px] leading-[1.55] text-[#4A5B70] lg:text-[16px]"
          >
            {howWeWorkMeta.sub}
          </p>
        </div>

        {/* WAI-ARIA auto-rotating tabs row (Pause/Play button FIRST) */}
        <div
          data-hww="tabs"
          className="mt-8 flex items-start gap-3 sm:gap-5 lg:mt-9 lg:items-center"
        >
          <button
            type="button"
            onClick={togglePlay}
            aria-label={paused ? "Play stages" : "Pause stages"}
            aria-pressed={paused}
            className="mt-1 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#DDE6EB] bg-white text-[#142438] shadow-xs transition-colors hover:border-[#142438] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#0033B8] lg:mt-0"
          >
            {paused ? (
              <LuPlay className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
            ) : (
              <LuPause className="h-4 w-4 fill-current" aria-hidden="true" />
            )}
          </button>

          <div
            role="tablist"
            aria-label="How GoPlay works"
            className="grid flex-1 grid-cols-4 gap-3 sm:gap-5 lg:gap-7"
          >
            {workStages.map((s, idx) => {
              const isActive = idx === activeIdx;
              return (
                <button
                  key={s.key}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`about-stage-tab-${s.key}`}
                  aria-selected={isActive}
                  aria-controls={`about-stage-panel-${s.key}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => selectStage(idx)}
                  onKeyDown={(e) => onTabKeyDown(e, idx)}
                  className="group relative cursor-pointer pt-3 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0033B8]"
                >
                  {/* Top 2px track */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[2px] overflow-hidden bg-[#E2E8F0]"
                  >
                    {isActive ? (
                      <span
                        key={`${s.key}-${cycleToken}-${paused ? "p" : "r"}`}
                        className="block h-full w-full origin-left will-change-transform"
                        style={{
                          backgroundColor: s.color,
                          transform: paused ? "scaleX(1)" : undefined,
                          animation: paused
                            ? "none"
                            : `about-stage-fill ${AUTO_MS}ms linear forwards`,
                          animationPlayState: autoplayRunning
                            ? "running"
                            : "paused",
                        }}
                      />
                    ) : null}
                  </span>

                  <span
                    className={cn(
                      "block text-[11px] font-bold tracking-[0.08em] tabular-nums transition-colors sm:text-[12px]",
                      !isActive && "text-[#94A3B8]",
                    )}
                    style={isActive ? { color: s.color } : undefined}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 block text-[14.5px] leading-tight font-extrabold transition-colors sm:text-[16px] lg:text-[18px]",
                      isActive
                        ? "text-[#142438]"
                        : "text-[#7A8899] group-hover:text-[#142438]",
                    )}
                  >
                    {s.name}
                  </span>
                  <span className="mt-0.5 hidden text-[13px] text-[#64748B] lg:block">
                    {s.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main stage + checklist panel */}
        <div className="mt-7 grid grid-cols-1 gap-7 lg:mt-8 lg:grid-cols-[1.22fr_0.95fr] lg:items-center lg:gap-12">
          <div data-hww="scene">
            <GroundStage
              stage={stage}
              beforeSrc={howWeWorkMeta.photos.before}
              afterSrc={howWeWorkMeta.photos.after}
              caption={howWeWorkMeta.photoCaption}
              inView={inView}
              onHoverChange={setHovering}
            />
          </div>

          <div
            ref={panelRef}
            data-hww="panel"
            role="tabpanel"
            id={`about-stage-panel-${stage.key}`}
            aria-labelledby={`about-stage-tab-${stage.key}`}
            onPointerEnter={() => setHovering(true)}
            onPointerLeave={() => setHovering(false)}
          >
            <p
              data-hww-in
              className="text-[11.5px] font-bold tracking-[0.12em] uppercase"
              style={{ color: stage.color }}
            >
              Stage {String(activeIdx + 1).padStart(2, "0")} of 0
              {workStages.length} &middot; {stage.name}
            </p>

            <h3
              data-hww-in
              className="mt-2 text-[24px] leading-[1.15] font-extrabold tracking-[-0.025em] text-[#142438] lg:text-[28px]"
            >
              {stage.title}
            </h3>

            <p
              data-hww-in
              className="mt-2.5 max-w-[460px] text-[14.5px] leading-[1.55] text-[#4A5B70] lg:text-[15.5px]"
            >
              {stage.text}
            </p>

            {/* 4 hairline checklist rows */}
            <ul className="mt-5 divide-y divide-[#EEF2F6] border-t border-b border-[#EEF2F6]">
              {stage.points.map((point) => (
                <li
                  key={point}
                  data-hww-in
                  className="flex items-center gap-3 py-3 text-[15px] font-medium text-[#142438] lg:text-[15.5px]"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-6 shrink-0 items-center justify-center rounded-full text-white"
                    style={{ backgroundColor: stage.color }}
                  >
                    <LuCheck className="h-3.5 w-3.5" strokeWidth={3} />
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            {/* Who does it chip */}
            <div data-hww-in className="mt-5">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#F1F5F9] px-3.5 py-1.5 text-[12.5px] font-bold text-[#142438]">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full"
                  style={{ backgroundColor: stage.color }}
                />
                <span>Who does it: {stage.who}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
