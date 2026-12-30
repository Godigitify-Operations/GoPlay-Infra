"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  LuArrowRight,
  LuChevronLeft,
  LuChevronRight,
  LuX,
} from "react-icons/lu";

import { IndustryLabel } from "@/components/industries/industry-icon";
import { RevealSection } from "@/components/motion/reveal-section";
import { StockPhotoTag } from "@/components/shared/stock-photo-tag";
import type { ProjectPhoto } from "@/lib/api/projects";

type ProjectGalleryProps = {
  photos: readonly ProjectPhoto[];
};

export function ProjectGallery({ photos }: ProjectGalleryProps) {
  const [viewerIdx, setViewerIdx] = useState<number | null>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const touchStartX = useRef<number | null>(null);

  const count = photos.length;

  const openViewer = useCallback((idx: number) => {
    lastFocusRef.current = document.activeElement as HTMLElement | null;
    setViewerIdx(idx);
  }, []);

  const closeViewer = useCallback(() => {
    setViewerIdx(null);
    requestAnimationFrame(() => {
      lastFocusRef.current?.focus();
    });
  }, []);

  const stepViewer = useCallback(
    (dir: -1 | 1) => {
      setViewerIdx((cur) => {
        if (cur === null) return null;
        return (cur + dir + count) % count;
      });
    },
    [count],
  );

  // Listen for hero "See all N photos" trigger.
  useEffect(() => {
    if (count < 3) return;
    function onOpen() {
      openViewer(0);
    }
    window.addEventListener("goplay:open-project-gallery", onOpen);
    return () =>
      window.removeEventListener("goplay:open-project-gallery", onOpen);
  }, [count, openViewer]);

  useEffect(() => {
    if (viewerIdx === null) return;
    closeBtnRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeViewer();
      if (e.key === "ArrowRight") stepViewer(1);
      if (e.key === "ArrowLeft") stepViewer(-1);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [viewerIdx, closeViewer, stepViewer]);

  if (count < 3) return null;

  const first = photos[0];
  const second = photos[1];
  const third = photos[2];
  const extraCount = count - 3;

  return (
    <RevealSection
      id="gallery"
      aria-labelledby="prj-gallery-heading"
      className="scroll-mt-24 bg-white py-12 md:py-16 lg:py-20"
    >
      <div className="mx-auto w-full max-w-[1328px] px-5 md:px-10 lg:px-14">
        <IndustryLabel>GALLERY</IndustryLabel>

        <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h2
            id="prj-gallery-heading"
            data-reveal="heading"
            className="text-[32px] leading-[1.08] font-semibold tracking-[-0.03em] text-goplay-ink lg:text-[44px]"
          >
            On the
            <br />
            ground.
          </h2>
          <button
            type="button"
            data-reveal="text"
            onClick={() => openViewer(0)}
            className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 self-start rounded-full border-[1.5px] border-goplay-ink bg-white px-5 text-[14px] font-bold text-goplay-ink transition-colors hover:bg-goplay-ink hover:text-white sm:self-auto"
          >
            <span>{`View all ${count} photos`}</span>
            <LuArrowRight aria-hidden className="size-4" />
          </button>
        </div>

        {/* Desktop: 2/3 large + 2 stacked right. Mobile: 1 large + 2 side-by-side */}
        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-12 lg:gap-5">
          <button
            type="button"
            data-reveal="card"
            onClick={() => openViewer(0)}
            className="group relative col-span-2 h-[260px] cursor-pointer overflow-hidden rounded-[22px] bg-[#EEF2F6] sm:h-[360px] lg:col-span-8 lg:h-[500px]"
          >
            <Image
              src={first.url}
              alt={first.alt}
              fill
              sizes="(max-width: 1024px) 100vw, 66vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
            <StockPhotoTag src={first.url} />
          </button>

          <div className="col-span-2 grid grid-cols-2 gap-4 lg:col-span-4 lg:grid-cols-1 lg:gap-5">
            <button
              type="button"
              data-reveal="card"
              onClick={() => openViewer(1)}
              className="group relative h-[150px] cursor-pointer overflow-hidden rounded-[20px] bg-[#EEF2F6] sm:h-[210px] lg:h-[240px]"
            >
              <Image
                src={second.url}
                alt={second.alt}
                fill
                sizes="(max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
              <StockPhotoTag src={second.url} />
            </button>

            <button
              type="button"
              data-reveal="card"
              onClick={() => openViewer(2)}
              className="group relative h-[150px] cursor-pointer overflow-hidden rounded-[20px] bg-[#EEF2F6] sm:h-[210px] lg:h-[240px]"
            >
              <Image
                src={third.url}
                alt={third.alt}
                fill
                sizes="(max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
              {extraCount === 0 && <StockPhotoTag src={third.url} />}
              {extraCount > 0 && (
                <span className="absolute inset-0 flex items-center justify-center bg-[#0B1626]/55 text-[18px] font-bold text-white backdrop-blur-[2px] sm:text-[22px]">
                  {`+${extraCount} photos`}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Full-screen viewer */}
      {viewerIdx !== null && photos[viewerIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Project photo viewer"
          className="fixed inset-0 z-[100] flex flex-col bg-[#0B1626]/95 text-white"
        >
          <div className="flex items-center justify-between px-5 py-4">
            <span className="text-[13.5px] font-bold tracking-[0.08em] text-white/80 tabular-nums">
              {viewerIdx + 1} / {count}
            </span>
            <button
              ref={closeBtnRef}
              type="button"
              aria-label="Close gallery"
              onClick={closeViewer}
              className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <LuX aria-hidden className="size-5" />
            </button>
          </div>

          <div
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
              const dx = endX - touchStartX.current;
              touchStartX.current = null;
              if (Math.abs(dx) > 40) stepViewer(dx < 0 ? 1 : -1);
            }}
            className="relative flex flex-1 items-center justify-center px-4 pb-6"
          >
            <button
              type="button"
              aria-label="Previous photo"
              onClick={() => stepViewer(-1)}
              className="absolute left-3 z-10 inline-flex size-12 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white backdrop-blur-sm hover:bg-white/22 sm:left-6"
            >
              <LuChevronLeft aria-hidden className="size-6" />
            </button>

            <div className="relative h-[68vh] w-full max-w-[1100px]">
              <Image
                src={photos[viewerIdx].url}
                alt={photos[viewerIdx].alt}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>

            <button
              type="button"
              aria-label="Next photo"
              onClick={() => stepViewer(1)}
              className="absolute right-3 z-10 inline-flex size-12 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white backdrop-blur-sm hover:bg-white/22 sm:right-6"
            >
              <LuChevronRight aria-hidden className="size-6" />
            </button>
          </div>

          <p className="px-6 pb-6 text-center text-[13.5px] text-white/75">
            {photos[viewerIdx].alt}
          </p>
        </div>
      )}
    </RevealSection>
  );
}
