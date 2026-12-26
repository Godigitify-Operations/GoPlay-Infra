"use client";

import { getImageProps } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import {
  LuArrowRight,
  LuChevronsLeftRight,
  LuPhone,
  LuPointer,
} from "react-icons/lu";

import {
  BeforeAfter,
  type BeforeAfterHandle,
} from "@/components/shared/before-after";
import { homeData } from "@/content/home";
import { CustomEase, gsap, MOTION } from "@/lib/gsap";
import { cn } from "@/lib/utils";

// How much of the width shows the old ground, in percent.
const SPLIT = { start: 18, peak: 72, rest: 50 };
const AUTO_ADVANCE_MS = 6500;
const RESUME_DELAY_MS = 3000;

// The photos cover the hero, so on most screens its height sets their width.
const WIDE_SIZES = "(max-aspect-ratio: 16/9) 164vh, 100vw";
const TALL_SIZES = "55vh";
const TALL_SCREEN = "(max-aspect-ratio: 3/5)";

const RISE =
  "animate-in fade-in-0 fill-mode-both ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:animate-none";

type HeroPhotoData = {
  image: string;
  tallImage: string;
  alt: string;
  monochrome?: boolean;
};

type HeroPhotoProps = {
  photo: HeroPhotoData;
  priority?: boolean;
};

// Phones get a tall crop, so they never download the sides they cannot show.
function HeroPhoto({ photo, priority = false }: HeroPhotoProps) {
  const common = {
    alt: photo.alt,
    fill: true,
    loading: "eager",
    fetchPriority: priority ? "high" : "low",
  } as const;
  const { props: tall } = getImageProps({
    ...common,
    src: photo.tallImage,
    sizes: TALL_SIZES,
  });
  const { props: wide } = getImageProps({
    ...common,
    src: photo.image,
    sizes: WIDE_SIZES,
  });

  return (
    <picture>
      <source media={TALL_SCREEN} srcSet={tall.srcSet} sizes={tall.sizes} />
      <img
        {...wide}
        alt={photo.alt}
        draggable={false}
        className={cn(
          "object-cover object-center",
          photo.monochrome && "grayscale-[90%] brightness-[0.68] contrast-[1.05]",
        )}
      />
    </picture>
  );
}

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const sliderRef = useRef<BeforeAfterHandle>(null);
  const introRef = useRef<gsap.core.Timeline | null>(null);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [interacted, setInteracted] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [pausedAfterDrag, setPausedAfterDrag] = useState(false);

  const slides = homeData.hero.slides;
  const activeSlide = slides[activeIndex] ?? slides[0];

  useEffect(
    () => () => {
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    },
    [],
  );

  // Auto-advance carousel every 6.5s; pauses only while dragging and resumes 3s after release.
  useEffect(() => {
    if (pausedAfterDrag) return;
    if (window.matchMedia(MOTION.reducedQuery).matches) return;

    const id = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, AUTO_ADVANCE_MS);

    return () => clearInterval(id);
  }, [pausedAfterDrag, slides.length]);

  function takeControl() {
    introRef.current?.kill();
    introRef.current = null;
    setInteracted(true);
  }

  // Intro: 0.45s wait, then 18% -> 72% -> 50% over 1.4s.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const ease = CustomEase.create("heroSwipe", "0.22,1,0.36,1");
        const swipe = { split: SPLIT.start };
        const onUpdate = () => sliderRef.current?.setPosition(swipe.split);

        introRef.current = gsap
          .timeline({ delay: 0.45, defaults: { ease, onUpdate } })
          .to(swipe, { split: SPLIT.peak, duration: 0.77 })
          .to(swipe, { split: SPLIT.rest, duration: 0.63 });
      });

      mm.add(MOTION.reducedQuery, () =>
        sliderRef.current?.setPosition(SPLIT.rest),
      );
    },
    { scope: sectionRef },
  );

  function handleDragStart() {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    setPausedAfterDrag(true);
  }

  function handleDragEnd() {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      setPausedAfterDrag(false);
    }, RESUME_DELAY_MS);
  }

  const { hero } = homeData;

  return (
    <section
      ref={sectionRef}
      data-section="01"
      data-name="Home"
      data-theme="dark"
      data-minute="0"
      className="relative h-[calc(100svh-65px)] min-h-[640px] w-full overflow-hidden bg-goplay-ink select-none sm:min-h-[600px] lg:h-[calc(100svh-101px)]"
    >
      {/* Shared Before/After slider driving the 8-sport carousel */}
      <BeforeAfter
        ref={sliderRef}
        start={SPLIT.start}
        showLabels={false}
        ariaLabel={hero.slider.label}
        onUserInteract={takeControl}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        className="absolute inset-0"
        afterContent={
          <>
            {slides.map((slide, idx) => (
              <div
                key={`after-${slide.id}`}
                aria-hidden={idx !== activeIndex}
                className={cn(
                  "absolute inset-0 transition-opacity duration-700 ease-out",
                  idx === activeIndex ? "opacity-100" : "opacity-0",
                )}
              >
                <HeroPhoto photo={slide.after} priority={idx === 0} />
              </div>
            ))}
          </>
        }
        beforeContent={
          <>
            {slides.map((slide, idx) => (
              <div
                key={`before-${slide.id}`}
                aria-hidden={idx !== activeIndex}
                className={cn(
                  "absolute inset-0 transition-opacity duration-700 ease-out",
                  idx === activeIndex ? "opacity-100" : "opacity-0",
                )}
              >
                <HeroPhoto photo={slide.before} priority={idx === 0} />
              </div>
            ))}
            <div className="absolute inset-0 bg-linear-to-b from-goplay-ink/70 via-goplay-ink/20 to-goplay-ink/70" />
          </>
        }
        renderDivider={(pos, isDragging) => (
          <div
            className="pointer-events-none absolute inset-y-0 z-[14] w-[3px] -translate-x-1/2 bg-linear-to-b from-transparent from-45% to-white to-65%"
            style={{ left: `${pos}%` }}
          >
            <div className="absolute bottom-[20%] left-1/2 flex -translate-x-1/2 flex-col items-center gap-3">
              <div className="relative flex items-center justify-center">
                <span className="absolute right-1/2 bottom-full mr-4 mb-3 rounded-full border border-white/15 bg-goplay-ink/90 px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap text-white sm:mr-5.5 sm:text-sm">
                  {activeSlide.before.label}
                </span>
                <span className="absolute bottom-full left-1/2 mb-3 ml-4 inline-flex items-center gap-1.5 rounded-full border border-white bg-white px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap text-goplay-ink sm:ml-5.5 sm:text-sm">
                  <span
                    aria-hidden
                    className="size-2.5 rounded-full bg-goplay-green"
                  />
                  {activeSlide.after.label}
                </span>
                {!interacted && (
                  <span
                    aria-hidden
                    className="goplay-handle-pulse absolute size-14 rounded-full bg-white sm:size-17"
                  />
                )}
                <div
                  data-knob
                  aria-hidden="true"
                  className={cn(
                    "relative flex size-14 items-center justify-center rounded-full bg-white text-goplay-blue shadow-xl ring-4 ring-white/40 transition-transform duration-150 sm:size-17",
                    isDragging && "scale-[1.08]",
                    "motion-reduce:!transition-none",
                  )}
                >
                  <LuChevronsLeftRight aria-hidden className="size-6 sm:size-7" />
                </div>
              </div>
              <span
                className={cn(
                  "inline-flex items-center gap-2 rounded-full bg-goplay-yellow px-3.5 py-1.5 text-xs font-bold whitespace-nowrap text-goplay-ink shadow sm:text-sm",
                  !interacted &&
                    "animate-bounce [animation-delay:1.85s] motion-reduce:animate-none",
                )}
              >
                <LuPointer aria-hidden className="size-4" />
                {isDragging ? hero.slider.dragging : hero.slider.hint}
              </span>
            </div>
          </div>
        )}
      />

      {/* Shades the text area and the bottom strip, and leaves the court clear */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-linear-to-b from-goplay-ink/65 via-goplay-ink/50 via-48% to-transparent to-68%" />
      <div className="pointer-events-none absolute inset-0 z-10 bg-linear-to-t from-goplay-ink/80 to-transparent to-50%" />

      {/* Top Headline & CTAs */}
      <div className="pointer-events-none relative z-20 mx-auto flex max-w-[1280px] flex-col items-center px-4 pt-6 text-center lg:pt-7">
        <p
          className={cn(
            RISE,
            "flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.12em] text-goplay-yellow uppercase delay-100 duration-400 slide-in-from-bottom-3 before:h-0.5 before:w-7 before:bg-goplay-yellow after:h-0.5 after:w-7 after:bg-goplay-yellow max-sm:before:hidden max-sm:after:hidden sm:text-[13px]",
          )}
        >
          {hero.eyebrow}
        </p>

        <h1
          className={cn(
            RISE,
            "mt-4 text-[40px] leading-[1.1] font-bold tracking-tight text-balance text-white delay-180 duration-500 slide-in-from-bottom-5 md:text-[52px] xl:text-[64px]",
          )}
        >
          {hero.titleBefore}
          <span className="text-goplay-yellow">{hero.titleHighlight}</span>
          {hero.titleAfter}
        </h1>

        <p
          className={cn(
            RISE,
            "mt-3.5 max-w-[38.5rem] text-base text-white delay-320 duration-450 slide-in-from-bottom-4 md:text-lg md:leading-[1.65]",
          )}
        >
          {hero.subtitle}
        </p>

        <div
          className={cn(
            RISE,
            "pointer-events-auto mt-6 flex flex-wrap items-center justify-center gap-3 delay-440 duration-450 slide-in-from-bottom-3.5",
          )}
        >
          <Link
            href={hero.primaryCta.href}
            className="inline-flex h-13 items-center gap-2.5 rounded-full bg-goplay-blue px-6 text-[15px] font-semibold text-white shadow-lg transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:h-14 sm:px-7 sm:text-base"
          >
            {hero.primaryCta.label}
            <LuArrowRight aria-hidden className="size-4.5" />
          </Link>
          <a
            href={hero.secondaryCta.href}
            className="inline-flex h-13 items-center gap-2.5 rounded-full border border-white/50 bg-goplay-ink/20 px-6 text-[15px] font-semibold text-white transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:h-14 sm:px-7 sm:text-base"
          >
            <LuPhone aria-hidden className="size-4.5" />
            {hero.secondaryCta.label}
          </a>
        </div>
      </div>

      {/* Bottom Stats Pill */}
      <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 px-4 sm:bottom-7">
        {/* Space on the right keeps the WhatsApp button off the text on phones */}
        <ul className="mx-auto grid w-full max-w-lg grid-cols-2 gap-x-3 gap-y-1.5 rounded-2xl border border-white/15 bg-goplay-ink/85 py-3 pr-19 pl-4 text-white/85 backdrop-blur-md md:px-6 lg:flex lg:w-fit lg:max-w-none lg:gap-0 lg:divide-x lg:divide-white/20 lg:px-2">
          {hero.stats.map((stat) => (
            <li key={stat.value} className="text-[13px] lg:px-6.5 lg:text-sm">
              <strong className="text-lg font-bold text-white lg:text-2xl">
                {stat.value}
              </strong>{" "}
              {stat.label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
