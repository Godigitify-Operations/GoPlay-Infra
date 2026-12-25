"use client";

import { useGSAP } from "@gsap/react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LuArrowLeft, LuArrowRight, LuPlay } from "react-icons/lu";

import {
  approvedTestimonials,
  devPlaceholderTestimonials,
  testimonialsMeta,
  type TestimonialItem,
  type TestimonialSegment,
} from "@/content/home";
import { gsap, MOTION } from "@/lib/gsap";
import { add, defaultReveal } from "@/lib/motion/reveal-presets";
import { useReveal } from "@/lib/motion/use-reveal";
import { cn } from "@/lib/utils";

const VideoModal = dynamic(
  () => import("@/components/shared/video-modal").then((m) => m.VideoModal),
  { ssr: false },
);

const SEGMENT_COLOURS: Record<TestimonialSegment, string> = {
  schools: "#0033B8",
  academies: "#1B9800",
  societies: "#00A9E0",
  public: "#E6222E",
  homes: "#FFCC0D",
};

const AUTO_MS = 6000;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "G";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getPose(pos: number) {
  if (pos === 0) {
    return {
      x: 0,
      xPercent: 0,
      y: 0,
      scale: 1,
      rotation: 0,
      autoAlpha: 1,
      zIndex: 4,
      filter: "brightness(1)",
    };
  }
  if (pos === 1) {
    return {
      x: 0,
      xPercent: 0,
      y: -18,
      scale: 0.95,
      rotation: 0,
      autoAlpha: 0.92,
      zIndex: 3,
      filter: "brightness(0.94)",
    };
  }
  if (pos === 2) {
    return {
      x: 0,
      xPercent: 0,
      y: -34,
      scale: 0.9,
      rotation: 0,
      autoAlpha: 0.72,
      zIndex: 2,
      filter: "brightness(0.88)",
    };
  }
  return {
    x: 0,
    xPercent: -120,
    y: 18,
    scale: 0.96,
    rotation: -8,
    autoAlpha: 0,
    zIndex: 1,
    filter: "brightness(0.9)",
  };
}

type TestimonialsProps = {
  items?: readonly TestimonialItem[];
  googleReviewsUrl?: string | null;
};

export function Testimonials({
  items: itemsProp,
  googleReviewsUrl = testimonialsMeta.googleReviewsUrl,
}: TestimonialsProps) {
  const isDevPreview =
    !itemsProp?.length &&
    approvedTestimonials.length < 3 &&
    process.env.NODE_ENV !== "production";

  const items = itemsProp?.length
    ? itemsProp
    : approvedTestimonials.length >= 3
      ? approvedTestimonials
      : isDevPreview
        ? devPlaceholderTestimonials
        : [];

  const sectionRef = useRef<HTMLElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const pointerStartXRef = useRef<number | null>(null);

  const [active, setActive] = useState(0);
  const [autoStopped, setAutoStopped] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [activeVideo, setActiveVideo] = useState<TestimonialItem | null>(null);

  const count = items.length;
  const videoItems = items
    .filter((item) =>
      isDevPreview
        ? Boolean(item.videoPoster)
        : Boolean(item.videoUrl && item.videoPoster),
    )
    .slice(0, 3);

  // Track section visibility for auto-advance pause
  useEffect(() => {
    if (count < 3) return;
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries[0].isIntersecting),
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [count]);

  // Pause auto-advance when tab is hidden
  useEffect(() => {
    if (count < 3) return;
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [count]);

  // Auto-advance every 6s unless stopped or paused
  useEffect(() => {
    if (count < 3 || autoStopped || hovered || focused || !inView || !tabVisible || activeVideo) {
      return;
    }
    if (window.matchMedia(MOTION.reducedQuery).matches) return;

    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % count);
    }, AUTO_MS);

    return () => window.clearInterval(id);
  }, [count, autoStopped, hovered, focused, inView, tabVisible, activeVideo]);

  // Entrance reveal (first view only)
  useReveal(sectionRef, {
    build: (tl, q, ctx) => {
      defaultReveal(tl, q, ctx);
      const quoteOutline = q('[data-tm="quote-outline"] path');
      const quoteFill = q('[data-tm="quote-fill"] path');
      if (quoteOutline.length) {
        tl.fromTo(
          quoteOutline,
          { drawSVG: "0%", opacity: 1 },
          { drawSVG: "100%", duration: 1.0, ease: "power2.out" },
          0,
        );
      }
      if (quoteFill.length) {
        tl.fromTo(
          quoteFill,
          { opacity: 0 },
          { opacity: 1, duration: 0.45, ease: "power2.out" },
          0.75,
        );
      }
      add(
        tl,
        q('[data-tm="controls"]'),
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" },
        0.45,
      );
      add(
        tl,
        q('[data-tm="deck"]'),
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.75, ease: "power3.out" },
        0.3,
      );
      add(
        tl,
        q('[data-tm="video"]'),
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.55, stagger: 0.08, ease: "power3.out" },
        0.65,
      );
    },
  });

  // Animate card deck poses whenever `active` changes
  useGSAP(
    () => {
      if (count < 3) return;
      const reduced = window.matchMedia(MOTION.reducedQuery).matches;

      cardRefs.current.forEach((el, idx) => {
        if (!el) return;
        const orderPos = (idx - active + count) % count;
        const target = getPose(orderPos);
        gsap.killTweensOf(el);
        if (reduced) {
          gsap.set(el, {
            ...target,
            x: 0,
            xPercent: 0,
            rotation: 0,
          });
        } else {
          gsap.to(el, {
            ...target,
            duration: 0.72,
            ease: "power3.inOut",
          });
        }
      });
    },
    { scope: deckRef, dependencies: [active, count] },
  );

  // Honesty rule: hide the entire section until at least 3 real approved quotes exist.
  if (count < 3) return null;

  const goPrev = () => {
    setAutoStopped(true);
    setActive((prev) => (prev - 1 + count) % count);
  };

  const goNext = () => {
    setAutoStopped(true);
    setActive((prev) => (prev + 1) % count);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerStartXRef.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const startX = pointerStartXRef.current;
    pointerStartXRef.current = null;
    if (startX === null) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) < 40) return;
    if (dx < 0) goNext();
    else goPrev();
  };

  return (
    <section
      ref={sectionRef}
      data-section="11"
      data-name="What clients say"
      data-theme="dark"
      data-minute="56"
      data-reveal-section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="relative overflow-hidden bg-[#0033B8] text-white"
    >
      {/* Decorative thin white concentric rings bottom-left */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-44 -left-40 hidden lg:block"
      >
        <div className="size-[420px] rounded-full border border-white/12" />
        <div className="absolute inset-12 rounded-full border border-white/12" />
        <div className="absolute inset-24 rounded-full border border-white/12" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1328px] px-5 py-16 md:px-10 md:py-20 lg:px-14 lg:py-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[410px_1fr] lg:items-start lg:gap-14 xl:grid-cols-[440px_1fr]">
          {/* Left column */}
          <div>
            {/* Big Sun Yellow quote mark (DrawSVG outline -> fill) */}
            <svg
              viewBox="0 0 120 96"
              aria-hidden="true"
              className="h-[74px] w-[94px] md:h-[96px] md:w-[122px] lg:h-[112px] lg:w-[144px]"
              fill="none"
            >
              <g data-tm="quote-outline">
                <path
                  pathLength={1}
                  d="M8 52 C8 22, 26 8, 48 6 L48 22 C35 24, 28 32, 28 46 H48 V90 H8 Z"
                  stroke="#FFCC0D"
                  strokeWidth="3"
                />
                <path
                  pathLength={1}
                  d="M68 52 C68 22, 86 8, 108 6 L108 22 C95 24, 88 32, 88 46 H108 V90 H68 Z"
                  stroke="#FFCC0D"
                  strokeWidth="3"
                />
              </g>
              <g data-tm="quote-fill">
                <path
                  d="M8 52 C8 22, 26 8, 48 6 L48 22 C35 24, 28 32, 28 46 H48 V90 H8 Z"
                  fill="#FFCC0D"
                />
                <path
                  d="M68 52 C68 22, 86 8, 108 6 L108 22 C95 24, 88 32, 88 46 H108 V90 H68 Z"
                  fill="#FFCC0D"
                />
              </g>
            </svg>

            <div
              data-reveal="eyebrow"
              className="mt-5 flex items-center gap-2.5 text-[12px] font-semibold tracking-[0.14em] uppercase"
            >
              <span className="font-bold text-[#FFCC0D]">
                {testimonialsMeta.number}
              </span>
              <span className="text-[#C7D4FF]">{testimonialsMeta.eyebrow}</span>
            </div>

            <h2
              id="testimonials-heading"
              data-reveal="heading"
              className="mt-3 text-[40px] leading-[1.04] font-bold tracking-[-0.035em] text-white md:text-[52px] lg:text-[60px]"
            >
              {testimonialsMeta.line1}
              <br />
              {testimonialsMeta.line2}
            </h2>

            <p
              data-reveal="text"
              className="mt-4 max-w-[380px] text-[16px] leading-[1.55] text-[#D7E2FF] md:text-[18px]"
            >
              {testimonialsMeta.sub}
            </p>

            {/* Controls & progress dashes */}
            <div
              data-tm="controls"
              className="mt-6 flex items-center gap-3"
            >
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous testimonial"
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/35 text-white transition-colors hover:bg-white hover:text-[#0033B8] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#FFCC0D] md:h-12 md:w-12"
              >
                <LuArrowLeft className="h-4.5 w-4.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={goNext}
                aria-label="Next testimonial"
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/35 text-white transition-colors hover:bg-white hover:text-[#0033B8] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#FFCC0D] md:h-12 md:w-12"
              >
                <LuArrowRight className="h-4.5 w-4.5" aria-hidden="true" />
              </button>

              <div className="ml-2 flex items-center gap-1.5" aria-hidden="true">
                {items.map((item, idx) => (
                  <span
                    key={item.id}
                    className={cn(
                      "h-1 rounded-full transition-all duration-300",
                      idx === active
                        ? "w-7 bg-[#FFCC0D]"
                        : "w-3 bg-white/40",
                    )}
                  />
                ))}
              </div>

              {autoStopped ? (
                <span className="ml-1 text-[11px] font-medium text-[#C7D4FF]">
                  Paused
                </span>
              ) : null}
            </div>

            {/* Google reviews card (shown when URL is set, or visually previewed in local dev) */}
            {googleReviewsUrl || isDevPreview ? (
              googleReviewsUrl ? (
                <a
                  href={googleReviewsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-7 hidden items-center gap-3.5 rounded-[16px] border border-white/20 bg-white/10 px-4 py-3.5 backdrop-blur-sm transition-colors hover:bg-white/16 lg:inline-flex"
                >
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[15px] font-bold text-[#0033B8]"
                  >
                    G
                  </span>
                  <span>
                    <span className="block text-[13.5px] font-bold text-white">
                      {testimonialsMeta.googleTitle}
                    </span>
                    <span className="block text-[12px] text-[#C7D4FF]">
                      {testimonialsMeta.googleSub}
                    </span>
                  </span>
                  <LuArrowRight className="ml-2 h-4 w-4 shrink-0 text-white" aria-hidden="true" />
                </a>
              ) : (
                <div className="mt-7 hidden items-center gap-3.5 rounded-[16px] border border-white/20 bg-white/10 px-4 py-3.5 backdrop-blur-sm lg:inline-flex">
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[15px] font-bold text-[#0033B8]"
                  >
                    G
                  </span>
                  <span>
                    <span className="block text-[13.5px] font-bold text-white">
                      {testimonialsMeta.googleTitle}
                    </span>
                    <span className="block text-[12px] text-[#C7D4FF]">
                      {testimonialsMeta.googleSub}
                    </span>
                  </span>
                  <LuArrowRight className="ml-2 h-4 w-4 shrink-0 text-white/70" aria-hidden="true" />
                </div>
              )
            ) : null}
          </div>

          {/* Right column: Card deck + optional video tiles */}
          <div>
            <div
              ref={deckRef}
              data-tm="deck"
              aria-roledescription="carousel"
              aria-label="Testimonials"
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
              onFocusCapture={() => setFocused(true)}
              onBlurCapture={() => setFocused(false)}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              className="relative h-[400px] touch-pan-y pt-10 sm:h-[385px] lg:h-[420px]"
            >
              {items.map((item, idx) => {
                const orderPos = (idx - active + count) % count;
                const isFront = orderPos === 0;
                const segColor = SEGMENT_COLOURS[item.segment] ?? "#0033B8";
                const initialsTextDark = item.segment === "homes" || item.segment === "societies";

                return (
                  <figure
                    key={item.id}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`${idx + 1} of ${count}`}
                    aria-hidden={!isFront}
                    inert={!isFront}
                    className="absolute inset-x-0 top-10 flex h-[calc(100%-2.5rem)] flex-col justify-between rounded-[24px] bg-white p-6 text-[#142438] shadow-[0_24px_60px_rgba(6,22,78,0.3)] md:rounded-[28px] md:p-9"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        {item.projectSlug ? (
                          <Link
                            href={`/projects/${item.projectSlug}`}
                            className="inline-flex items-center gap-2 rounded-full bg-[#F1F5F9] px-3 py-1 text-[12px] font-semibold text-[#142438] hover:bg-[#E2E8F0]"
                          >
                            <span
                              aria-hidden="true"
                              className="size-2 rounded-full"
                              style={{ backgroundColor: segColor }}
                            />
                            <span>{item.projectLabel}</span>
                          </Link>
                        ) : (
                          <span className="inline-flex items-center gap-2 rounded-full bg-[#F1F5F9] px-3 py-1 text-[12px] font-semibold text-[#142438]">
                            <span
                              aria-hidden="true"
                              className="size-2 rounded-full"
                              style={{ backgroundColor: segColor }}
                            />
                            <span>{item.projectLabel}</span>
                          </span>
                        )}

                        {item.isPlaceholder ? (
                          <span className="rounded-md bg-[#FFF3C4] px-2.5 py-1 text-[10.5px] font-bold tracking-[0.08em] text-[#5C4500] uppercase">
                            Placeholder
                          </span>
                        ) : null}
                      </div>

                      {/* Owner-coloured quote icon */}
                      <svg
                        viewBox="0 0 32 26"
                        aria-hidden="true"
                        className="mt-4 h-5 w-6"
                        fill={segColor}
                      >
                        <path d="M0 15 C0 6, 5 2, 12 0 L12 6 C8 7, 6 9, 6 13 H12 V26 H0 Z M18 15 C18 6, 23 2, 30 0 L30 6 C26 7, 24 9, 24 13 H30 V26 H18 Z" />
                      </svg>

                      <blockquote className="mt-4 text-[20px] leading-[1.38] font-semibold tracking-[-0.015em] text-[#142438] md:text-[26px]">
                        {item.quote}
                      </blockquote>
                    </div>

                    <figcaption className="mt-4 flex items-center justify-between gap-3 border-t border-[#EEF2F6] pt-4">
                      <div className="flex items-center gap-3">
                        {item.avatar ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={item.avatar}
                            alt={item.name}
                            width={42}
                            height={42}
                            loading="lazy"
                            className="size-[42px] shrink-0 rounded-full object-cover"
                          />
                        ) : (
                          <span
                            aria-hidden="true"
                            className={cn(
                              "flex size-[42px] shrink-0 items-center justify-center rounded-full text-[13.5px] font-bold",
                              initialsTextDark ? "text-[#142438]" : "text-white",
                            )}
                            style={{ backgroundColor: segColor }}
                          >
                            {getInitials(item.name)}
                          </span>
                        )}
                        <div>
                          <p className="text-[15px] leading-tight font-bold text-[#142438]">
                            {item.name}
                          </p>
                          <p className="mt-0.5 text-[12.5px] text-[#4A5B73]">
                            {item.role}, {item.organisation}, {item.city}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 text-[12.5px] font-semibold text-[#4A5B73] tabular-nums">
                        {String(idx + 1).padStart(2, "0")} /{" "}
                        {String(count).padStart(2, "0")}
                      </span>
                    </figcaption>
                  </figure>
                );
              })}
            </div>

            {/* Optional real video story tiles */}
            {videoItems.length > 0 ? (
              <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                {videoItems.map((vid, vIdx) => (
                  <button
                    key={`vid-${vid.id}`}
                    type="button"
                    data-tm="video"
                    onClick={() => {
                      if (!vid.videoUrl) return;
                      setAutoStopped(true);
                      setActiveVideo(vid);
                    }}
                    className={cn(
                      "group relative h-[168px] cursor-pointer overflow-hidden rounded-[18px] bg-[#0B1E5C] text-left focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#FFCC0D] sm:h-[156px]",
                      vIdx > 0 && "hidden sm:block",
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={vid.videoPoster ?? ""}
                      alt={`${vid.role} video story`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061233]/85 via-[#061233]/25 to-transparent"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute top-1/2 left-1/2 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#0033B8] shadow-lg transition-transform duration-200 group-hover:scale-110"
                    >
                      <LuPlay className="ml-0.5 h-4 w-4 fill-current" />
                    </span>
                    <span className="absolute right-3 bottom-2.5 left-3 truncate text-[12.5px] font-semibold text-white">
                      {vid.videoLabel ?? `${vid.role} · video`}
                    </span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Lazy video dialog */}
      <VideoModal
        open={Boolean(activeVideo)}
        onClose={() => setActiveVideo(null)}
        title={activeVideo ? `${activeVideo.name} — ${activeVideo.organisation}` : ""}
        videoUrl={activeVideo?.videoUrl ?? ""}
        captionsUrl={activeVideo?.captionsUrl ?? undefined}
      />
    </section>
  );
}
