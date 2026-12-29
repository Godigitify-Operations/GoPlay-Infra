"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LuArrowRight, LuChevronLeft, LuChevronRight } from "react-icons/lu";

import { cn } from "@/lib/utils";

import type { ShopBannerSlide } from "../../types";

type ShopBannerProps = {
  slides: readonly ShopBannerSlide[];
};

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function subscribeVisibility(cb: () => void) {
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
}

function DeskIllustration() {
  return (
    <svg
      viewBox="0 0 320 220"
      fill="none"
      aria-hidden="true"
      className="h-auto w-[220px] opacity-90 sm:w-[300px]"
    >
      <ellipse cx="160" cy="196" rx="118" ry="12" fill="rgba(0,0,0,0.22)" />
      <path
        d="M84 96L74 188M236 96L246 188"
        stroke="#A7D6B6"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <rect
        x="52"
        y="62"
        width="216"
        height="22"
        rx="6"
        fill="#E5B97E"
        stroke="#FFF4DF"
        strokeWidth="2"
      />
      <path
        d="M70 84V186M250 84V186M70 144H250"
        stroke="#D4E8DC"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <rect
        x="76"
        y="128"
        width="168"
        height="16"
        rx="5"
        fill="#D6A567"
        stroke="#FFF4DF"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function ShopBanner({ slides }: ShopBannerProps) {
  const count = slides.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => true,
  );
  const tabHidden = useSyncExternalStore(
    subscribeVisibility,
    () => document.hidden,
    () => false,
  );

  useEffect(() => {
    if (count <= 1 || paused || tabHidden || reducedMotion) return;
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % count);
    }, 6000);
    return () => window.clearInterval(id);
  }, [count, paused, tabHidden, reducedMotion]);

  if (count === 0) return null;

  function go(dir: -1 | 1) {
    setActive((prev) => (prev + dir + count) % count);
  }

  function onTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function onTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 40) {
      go(delta < 0 ? 1 : -1);
    }
  }

  const prevIdx = (active - 1 + count) % count;
  const nextIdx = (active + 1) % count;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured shop collections"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative overflow-hidden bg-white pt-4 pb-2 sm:pt-6"
    >
      <div className="relative mx-auto flex max-w-[1440px] items-center justify-center gap-4 px-3 sm:px-4 lg:px-0">
        {count > 1 && (
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => go(-1)}
            style={{ backgroundColor: slides[prevIdx].bgTint }}
            className="hidden h-[460px] w-[84px] shrink-0 scale-[0.96] cursor-pointer overflow-hidden rounded-r-[24px] opacity-45 transition-[transform,opacity] duration-500 hover:opacity-70 lg:block xl:w-[110px]"
          >
            {slides[prevIdx].image && (
              <Image
                src={slides[prevIdx].image!}
                alt=""
                fill
                sizes="120px"
                className="object-cover"
              />
            )}
          </button>
        )}

        <div
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          className="relative h-[380px] w-full max-w-[1240px] shrink-0 overflow-hidden rounded-[22px] sm:h-[440px] lg:h-[480px] lg:rounded-[24px]"
          style={{ backgroundColor: slides[active].bgTint }}
        >
          {slides.map((slide, idx) => {
            const isCurrent = idx === active;
            return (
              <div
                key={slide.id}
                aria-hidden={!isCurrent}
                className={cn(
                  "absolute inset-0 transition-opacity duration-600 ease-out",
                  isCurrent
                    ? "pointer-events-auto z-10 opacity-100"
                    : "pointer-events-none z-0 opacity-0",
                )}
              >
                {slide.image ? (
                  <>
                    <Image
                      src={slide.image}
                      alt={slide.title}
                      fill
                      priority={idx === 0}
                      sizes="(max-width: 1024px) 100vw, 1240px"
                      className={cn(
                        "object-cover transition-transform duration-1000 ease-out",
                        isCurrent && !reducedMotion ? "scale-100" : "scale-105",
                      )}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-r from-[#0B1626]/88 via-[#0B1626]/58 to-[#0B1626]/18"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#0B1626]/70 via-transparent to-transparent sm:hidden"
                    />
                  </>
                ) : (
                  <div
                    className="relative flex h-full w-full items-center justify-end pr-6 sm:pr-16"
                    style={{
                      background:
                        "radial-gradient(circle at 76% 48%, rgba(27,152,0,0.28), transparent 56%), linear-gradient(125deg, #0E2B22 0%, #174434 58%, #103227 100%)",
                    }}
                  >
                    <div className="hidden flex-col items-center gap-2 sm:flex">
                      <DeskIllustration />
                      {slide.photoPending && (
                        <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[10px] font-bold tracking-[0.12em] text-white/80 uppercase">
                          Photo to come
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <div className="absolute inset-0 flex flex-col justify-end p-6 sm:justify-center sm:p-12 lg:p-16">
                  <div
                    className={cn(
                      "max-w-[560px] transition-[transform,opacity] duration-500 ease-out",
                      isCurrent
                        ? "translate-y-0 opacity-100"
                        : "translate-y-4 opacity-0",
                    )}
                  >
                    <p
                      className="text-[11.5px] font-extrabold tracking-[0.14em] uppercase"
                      style={{ color: slide.accent }}
                    >
                      {slide.eyebrow}
                    </p>
                    <h1 className="mt-2.5 text-[34px] leading-[1.04] font-extrabold tracking-[-0.035em] text-white sm:text-[48px] lg:text-[54px]">
                      {slide.title}
                    </h1>
                    <p className="mt-3 max-w-[440px] text-[15px] leading-[1.55] text-white/88 sm:text-[17px]">
                      {slide.line}
                    </p>
                    <div className="mt-6">
                      <Link
                        href={slide.href}
                        tabIndex={isCurrent ? 0 : -1}
                        className="inline-flex h-[46px] items-center gap-2 rounded-full bg-[#FFCC0D] px-6 text-[14.5px] font-extrabold text-[#142438] transition-colors hover:bg-[#F2C000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      >
                        <span>{slide.ctaLabel}</span>
                        <LuArrowRight aria-hidden className="size-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {count > 1 && (
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => go(1)}
            style={{ backgroundColor: slides[nextIdx].bgTint }}
            className="hidden h-[460px] w-[84px] shrink-0 scale-[0.96] cursor-pointer overflow-hidden rounded-l-[24px] opacity-45 transition-[transform,opacity] duration-500 hover:opacity-70 lg:block xl:w-[110px]"
          >
            {slides[nextIdx].image && (
              <Image
                src={slides[nextIdx].image!}
                alt=""
                fill
                sizes="120px"
                className="object-cover"
              />
            )}
          </button>
        )}

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous slide"
              className="absolute top-1/2 left-4 z-20 hidden size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#E3E9EF] bg-white text-[#142438] shadow-[0_10px_24px_-10px_rgba(20,36,56,0.3)] transition-transform hover:scale-105 lg:inline-flex"
            >
              <LuChevronLeft aria-hidden className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next slide"
              className="absolute top-1/2 right-4 z-20 hidden size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#E3E9EF] bg-white text-[#142438] shadow-[0_10px_24px_-10px_rgba(20,36,56,0.3)] transition-transform hover:scale-105 lg:inline-flex"
            >
              <LuChevronRight aria-hidden className="size-5" />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div
          role="tablist"
          aria-label="Banner slides"
          className="mt-4 flex items-center justify-center gap-2"
        >
          {slides.map((slide, idx) => {
            const isCurrent = idx === active;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`Slide ${idx + 1}: ${slide.eyebrow}`}
                onClick={() => setActive(idx)}
                className={cn(
                  "h-2 cursor-pointer rounded-full transition-[width,background-color] duration-300",
                  isCurrent
                    ? "w-[34px] bg-[#142438]"
                    : "w-2 bg-[#CBD5E1] hover:bg-[#94A3B8]",
                )}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
