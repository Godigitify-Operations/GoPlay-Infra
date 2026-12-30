"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  LuBox,
  LuCheck,
  LuChevronLeft,
  LuChevronRight,
  LuShare2,
  LuX,
  LuZoomIn,
} from "react-icons/lu";

import { StockPhotoTag } from "@/components/shared/stock-photo-tag";
import { cn } from "@/lib/utils";

import type { ShopGalleryImage, ShopModel3D, ShopTagKey } from "../../types";
import { Product3D } from "./product-3d";

const TAG_META: Record<ShopTagKey, { label: string; dot: string }> = {
  "name-number": { label: "Name + number", dot: "#5A4FCF" },
  "logo-print": { label: "Logo print", dot: "#5A4FCF" },
  engraving: { label: "Engraving", dot: "#D99A00" },
  "ready-to-ship": { label: "Ready to ship", dot: "#1B9800" },
  "made-to-order": { label: "Made to order", dot: "#64748B" },
  new: { label: "New", dot: "#0033B8" },
};

type ProductGalleryProps = {
  images: readonly ShopGalleryImage[];
  bgTint: string;
  productName: string;
  tag?: ShopTagKey | null;
  colourKey: string;
  colourName: string;
  colourHex: string;
  model3d?: ShopModel3D | null;
  previewName?: string;
  previewNumber?: string;
  previewLogoUrl?: string | null;
  previewEngravingLines?: readonly string[];
};

export function ProductGallery({
  images,
  bgTint,
  productName,
  tag,
  colourKey,
  colourName,
  colourHex,
  model3d,
  previewName,
  previewNumber,
  previewLogoUrl,
  previewEngravingLines,
}: ProductGalleryProps) {
  const [view3D, setView3D] = useState(false);
  const [selectedByColour, setSelectedByColour] = useState<{
    key: string;
    index: number;
  }>({ key: colourKey, index: 0 });
  const activeIdx =
    selectedByColour.key === colourKey
      ? Math.min(selectedByColour.index, Math.max(images.length - 1, 0))
      : 0;

  const setActiveIdx = (next: number) => {
    setSelectedByColour({ key: colourKey, index: next });
  };

  const [viewerOpen, setViewerOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const mainBtnRef = useRef<HTMLButtonElement>(null);

  const count = images.length;
  const current = images[activeIdx] ?? images[0];
  const tagMeta = tag ? TAG_META[tag] : null;

  useEffect(() => {
    if (!viewerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setViewerOpen(false);
        mainBtnRef.current?.focus();
      } else if (e.key === "ArrowLeft") {
        setActiveIdx((activeIdx - 1 + count) % count);
      } else if (e.key === "ArrowRight") {
        setActiveIdx((activeIdx + 1) % count);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  });

  function step(dir: -1 | 1) {
    if (count <= 1) return;
    setActiveIdx((activeIdx + dir + count) % count);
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
      step(delta < 0 ? 1 : -1);
    }
  }

  async function handleShare(e: React.MouseEvent) {
    e.stopPropagation();
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: productName, url });
        return;
      } catch {
        // Fallback to copy
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  }

  if (!current) return null;

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:gap-3.5">
      {/* Desktop vertical thumbnail rail */}
      <div
        role="group"
        aria-label="Product photos"
        className="hidden flex-col gap-2.5 lg:flex"
      >
        {model3d && (
          <button
            type="button"
            onClick={() => setView3D(true)}
            aria-label={`View ${productName} in 3D`}
            aria-current={view3D ? "true" : undefined}
            className={cn(
              "flex size-[84px] shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-[16px] border-2 bg-[#142438] text-white transition-[border-color,transform] duration-200 hover:scale-[1.02]",
              view3D ? "border-[#FFCC0D] ring-2 ring-[#FFCC0D]/35" : "border-[#142438]",
            )}
          >
            <LuBox aria-hidden className="size-5 text-[#FFCC0D]" />
            <span className="text-[12px] font-extrabold tracking-[0.06em]">3D</span>
          </button>
        )}

        {images.map((img, idx) => {
          const active = !view3D && idx === activeIdx;
          return (
            <button
              key={`${colourKey}-t-${idx}`}
              type="button"
              onClick={() => {
                setView3D(false);
                setActiveIdx(idx);
              }}
              aria-label={`Show photo ${idx + 1} of ${count}: ${img.label}`}
              aria-current={active ? "true" : undefined}
              style={{ backgroundColor: bgTint }}
              className={cn(
                "relative size-[84px] shrink-0 cursor-pointer overflow-hidden rounded-[16px] border-2 transition-[border-color,transform] duration-200",
                active
                  ? "border-[#142438]"
                  : "border-transparent hover:border-[#CBD5E1]",
              )}
            >
              <Image
                src={img.src}
                alt=""
                fill
                sizes="84px"
                className={cn(
                  img.label === "In a match" || img.label === "On the rail" || img.label === "Sports day"
                    ? "object-cover"
                    : "object-contain p-2",
                )}
              />
            </button>
          );
        })}
      </div>

      {/* Main photo frame or interactive 3D stage */}
      <div className="relative min-w-0 flex-1">
        {view3D && model3d ? (
          <Product3D
            model={model3d}
            productName={productName}
            colourName={colourName}
            colourHex={colourHex}
            bgTint={bgTint}
            previewName={previewName}
            previewNumber={previewNumber}
            previewLogoUrl={previewLogoUrl}
            previewEngravingLines={previewEngravingLines}
            onClose={() => setView3D(false)}
          />
        ) : (
          <div
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
            style={{ backgroundColor: bgTint }}
            className="group/main relative h-[380px] w-full overflow-hidden sm:h-[520px] sm:rounded-[24px] lg:h-[620px] lg:rounded-[28px]"
          >
          <button
            ref={mainBtnRef}
            type="button"
            onClick={() => setViewerOpen(true)}
            aria-label={`Open full-screen photo viewer: ${current.label}`}
            className="absolute inset-0 z-0 cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#0033B8]"
          >
            <Image
              key={`${colourKey}-${activeIdx}-${current.src}`}
              src={current.src}
              alt={current.alt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 680px"
              className={cn(
                "pdp-fade-in transition-transform duration-600 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover/main:scale-108",
                current.label === "In a match" ||
                  current.label === "On the rail" ||
                  current.label === "Sports day"
                  ? "object-cover"
                  : "object-contain p-8 sm:p-12",
              )}
            />
          </button>

          {/* Top-left tag pill */}
          {tagMeta && (
            <span className="pointer-events-none absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[11.5px] leading-none font-bold text-[#142438] shadow-sm backdrop-blur-sm">
              <span
                aria-hidden="true"
                className="size-2 rounded-full"
                style={{ backgroundColor: tagMeta.dot }}
              />
              {tagMeta.label}
            </span>
          )}

          <StockPhotoTag src={current.src} className="top-16 right-3.5 bottom-auto" />

          {/* Top-right Share & Zoom buttons */}
          <div className="absolute top-3.5 right-3.5 z-10 flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              aria-label={copied ? "Link copied" : "Share product link"}
              className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/95 text-[#142438] shadow-sm backdrop-blur-sm transition-transform hover:scale-105"
            >
              {copied ? (
                <LuCheck aria-hidden className="size-4 text-[#1B9800]" />
              ) : (
                <LuShare2 aria-hidden className="size-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setViewerOpen(true)}
              aria-label="Zoom photo"
              className="hidden size-10 cursor-pointer items-center justify-center rounded-full bg-white/95 text-[#142438] shadow-sm backdrop-blur-sm transition-transform hover:scale-105 sm:inline-flex"
            >
              <LuZoomIn aria-hidden className="size-4" />
            </button>
          </div>

          {/* Left / Right arrows */}
          {count > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  step(-1);
                }}
                aria-label="Previous photo"
                className="absolute top-1/2 left-3 z-10 hidden size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/95 text-[#142438] shadow-md transition-transform hover:scale-105 sm:inline-flex"
              >
                <LuChevronLeft aria-hidden className="size-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  step(1);
                }}
                aria-label="Next photo"
                className="absolute top-1/2 right-3 z-10 hidden size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/95 text-[#142438] shadow-md transition-transform hover:scale-105 sm:inline-flex"
              >
                <LuChevronRight aria-hidden className="size-5" />
              </button>
            </>
          )}

          {/* View in 3D button (bottom-left) */}
          {model3d && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setView3D(true);
              }}
              className="absolute bottom-3.5 left-3.5 z-10 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-white/95 px-3.5 text-[12px] font-extrabold text-[#142438] shadow-md backdrop-blur-sm transition-transform hover:scale-105"
            >
              <LuBox aria-hidden className="size-3.5 text-[#0033B8]" />
              <span>View in 3D</span>
            </button>
          )}

          {/* Counter pill (right-aligned on narrow mobile so it never touches View in 3D) */}
          <span className="pointer-events-none absolute right-3.5 bottom-3.5 z-10 rounded-full bg-[#142438]/85 px-3.5 py-1.5 text-[12px] font-bold text-white tabular-nums backdrop-blur-sm sm:right-auto sm:left-1/2 sm:-translate-x-1/2">
            {current.label} · {activeIdx + 1} / {count}
          </span>
        </div>
        )}

        {/* Mobile dots + thumbnail strip */}
        <div className="mt-3 flex flex-col gap-2.5 px-3 sm:px-0 lg:hidden">
          {count > 1 && (
            <div className="flex items-center justify-center gap-1.5">
              {images.map((img, idx) => (
                <button
                  key={`${colourKey}-dot-${idx}`}
                  type="button"
                  aria-label={`Photo ${idx + 1}: ${img.label}`}
                  onClick={() => setActiveIdx(idx)}
                  className={cn(
                    "h-1.5 rounded-full transition-[width,background-color] duration-200",
                    idx === activeIdx
                      ? "w-6 bg-[#142438]"
                      : "w-1.5 bg-[#CBD5E1]",
                  )}
                />
              ))}
            </div>
          )}

          <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {model3d && (
              <button
                type="button"
                onClick={() => setView3D(true)}
                aria-label={`View ${productName} in 3D`}
                className={cn(
                  "flex size-16 shrink-0 flex-col items-center justify-center gap-0.5 rounded-[12px] border-2 bg-[#142438] text-white",
                  view3D ? "border-[#FFCC0D]" : "border-[#142438]",
                )}
              >
                <LuBox aria-hidden className="size-4 text-[#FFCC0D]" />
                <span className="text-[11px] font-extrabold">3D</span>
              </button>
            )}
            {images.map((img, idx) => {
              const active = !view3D && idx === activeIdx;
              return (
                <button
                  key={`${colourKey}-mt-${idx}`}
                  type="button"
                  onClick={() => {
                    setView3D(false);
                    setActiveIdx(idx);
                  }}
                  aria-label={`Show photo ${idx + 1} of ${count}: ${img.label}`}
                  style={{ backgroundColor: bgTint }}
                  className={cn(
                    "relative size-16 shrink-0 overflow-hidden rounded-[12px] border-2",
                    active ? "border-[#142438]" : "border-transparent",
                  )}
                >
                  <Image
                    src={img.src}
                    alt=""
                    fill
                    sizes="64px"
                    className={cn(
                      img.label === "In a match" || img.label === "On the rail" || img.label === "Sports day"
                        ? "object-cover"
                        : "object-contain p-1.5",
                    )}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Full-screen viewer dialog */}
      {viewerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${productName} photo viewer`}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0B1626]/94 p-4 backdrop-blur-sm"
          onClick={() => {
            setViewerOpen(false);
            mainBtnRef.current?.focus();
          }}
        >
          <button
            type="button"
            onClick={() => {
              setViewerOpen(false);
              mainBtnRef.current?.focus();
            }}
            aria-label="Close photo viewer"
            className="absolute top-4 right-4 z-10 inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <LuX aria-hidden className="size-5" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
            className="pdp-viewer-in relative h-[72vh] w-full max-w-[920px]"
          >
            <Image
              src={current.src}
              alt={current.alt}
              fill
              sizes="920px"
              className="object-contain"
            />
          </div>

          {count > 1 && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="mt-4 flex items-center gap-4 text-white"
            >
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous photo"
                className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
              >
                <LuChevronLeft aria-hidden className="size-5" />
              </button>
              <span className="text-[13.5px] font-bold tabular-nums">
                {current.label} · {activeIdx + 1} / {count}
              </span>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next photo"
                className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
              >
                <LuChevronRight aria-hidden className="size-5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
