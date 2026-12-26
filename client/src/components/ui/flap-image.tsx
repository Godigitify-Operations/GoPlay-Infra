"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import {
  getMotionMode,
  isReduced,
  subscribeMotionMode,
} from "@/components/motion/motion-capabilities";
import { cn } from "@/lib/utils";

type FlapImageProps = {
  src: string;
  prevSrc: string | null;
  alt: string;
  cols?: number;
  rows?: number;
  flipKey: string;
  className?: string;
};

function subscribeMode(onStoreChange: () => void): () => void {
  return subscribeMotionMode(() => onStoreChange());
}

/**
 * Tile-by-tile flip gallery image (4x3 grid by default).
 * Full mode folds tiles down in a diagonal wave; Light mode crossfades; Reduced swaps instantly.
 */
export function FlapImage({
  src,
  prevSrc,
  alt,
  cols = 4,
  rows = 3,
  flipKey,
  className,
}: FlapImageProps) {
  const mode = useSyncExternalStore(
    subscribeMode,
    getMotionMode,
    () => "reduced",
  );
  const useTiles = mode === "full";
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    if (!prevSrc || prevSrc === src) return;
    if (isReduced()) return;

    const timer = window.setTimeout(() => {
      setAnimating(false);
    }, (cols + rows) * 60 + 560);

    const startId = window.requestAnimationFrame(() => setAnimating(true));
    return () => {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(startId);
    };
  }, [src, prevSrc, cols, rows, flipKey]);

  const tiles = Array.from({ length: cols * rows }, (_, i) => ({
    col: i % cols,
    row: Math.floor(i / cols),
  }));

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-[#070D18]",
        className,
      )}
    >
      {/* Underlying previous image visible while tiles fold down */}
      {prevSrc ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={prevSrc}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      ) : null}

      {/* Fallback / final full image (shown cleanly when not mid-tile-flip) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={cn(
          "absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-400 motion-reduce:!transition-none",
          useTiles && animating ? "opacity-0" : "opacity-100",
        )}
      />

      {/* 4x3 flipping tile wave (Full mode only) */}
      {useTiles && animating ? (
        <div
          key={flipKey}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          {tiles.map(({ col, row }) => {
            const tileW = 100 / cols;
            const tileH = 100 / rows;
            const bgX = cols > 1 ? (col / (cols - 1)) * 100 : 0;
            const bgY = rows > 1 ? (row / (rows - 1)) * 100 : 0;

            return (
              <span
                key={`${col}-${row}`}
                className="flap-tile-in absolute block"
                style={{
                  left: `${col * tileW}%`,
                  top: `${row * tileH}%`,
                  // +1px overlap eliminates hairline seams at 1x/2x DPR
                  width: `calc(${tileW}% + 1px)`,
                  height: `calc(${tileH}% + 1px)`,
                  backgroundImage: `url(${src})`,
                  backgroundSize: `${cols * 100}% ${rows * 100}%`,
                  backgroundPosition: `${bgX}% ${bgY}%`,
                  animationDelay: `${(col + row) * 55}ms`,
                  boxShadow: "inset 0 0 0 0.5px rgba(7,13,24,0.22)",
                }}
              />
            );
          })}
        </div>
      ) : null}

      {/* Subtle persistent flap-panel grid lines matching the board aesthetic */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: [
            `linear-gradient(to right, rgba(7,13,24,0.34) 1px, transparent 1px)`,
            `linear-gradient(to bottom, rgba(7,13,24,0.34) 1px, transparent 1px)`,
          ].join(", "),
          backgroundSize: `${100 / cols}% ${100 / rows}%`,
        }}
      />
    </div>
  );
}
