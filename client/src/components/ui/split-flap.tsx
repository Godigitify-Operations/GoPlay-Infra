"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import {
  getMotionMode,
  isReduced,
  subscribeMotionMode,
} from "@/components/motion/motion-capabilities";
import { cn } from "@/lib/utils";

const CHARSET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&- ";

type SplitFlapProps = {
  text: string;
  width: number;
  size?: "hero" | "board" | "panel" | "mobile";
  tone?: "yellow" | "board" | "activeRow";
  /** Increment or toggle to trigger a fresh scramble (e.g. when section reveals). */
  trigger?: number;
  /** Extra frame delay before this row starts settling (4 frames per row on board). */
  rowDelay?: number;
  className?: string;
};

type CellState = {
  char: string;
  tick: number;
};

function sanitize(text: string, width: number): string {
  return text.toUpperCase().slice(0, width).padEnd(width, " ");
}

function randomChar(): string {
  return CHARSET[Math.floor(Math.random() * CHARSET.length)] ?? " ";
}

function subscribeMode(onStoreChange: () => void): () => void {
  return subscribeMotionMode(() => onStoreChange());
}

export function SplitFlap({
  text,
  width,
  size = "board",
  tone = "board",
  trigger = 0,
  rowDelay = 0,
  className,
}: SplitFlapProps) {
  const target = sanitize(text, width);
  const mode = useSyncExternalStore(
    subscribeMode,
    getMotionMode,
    () => "reduced",
  );
  const animateFlip = mode === "full";
  const reduced = mode === "reduced";

  const [cells, setCells] = useState<CellState[]>(() =>
    target.split("").map((char) => ({ char, tick: 0 })),
  );
  const prevTargetRef = useRef(target);
  const prevTriggerRef = useRef(trigger);

  useEffect(() => {
    const targetChanged = target !== prevTargetRef.current;
    const triggerChanged = trigger !== prevTriggerRef.current;
    if (!targetChanged && !triggerChanged) return;

    prevTargetRef.current = target;
    prevTriggerRef.current = trigger;

    if (isReduced()) return;

    const settleAt = target.split("").map((_, idx) => {
      const jitter = 3 + Math.floor(Math.random() * 5);
      return rowDelay + idx + jitter;
    });
    const maxFrame = Math.max(...settleAt);
    let frame = 0;

    const timer = window.setInterval(() => {
      frame += 1;
      setCells((prev) =>
        target.split("").map((goal, idx) => {
          if (frame >= settleAt[idx]) {
            const changed = prev[idx]?.char !== goal;
            return {
              char: goal,
              tick: changed ? (prev[idx]?.tick ?? 0) + 1 : (prev[idx]?.tick ?? 0),
            };
          }
          if (frame < rowDelay) {
            return prev[idx] ?? { char: " ", tick: 0 };
          }
          return {
            char: randomChar(),
            tick: (prev[idx]?.tick ?? 0) + 1,
          };
        }),
      );

      if (frame >= maxFrame) {
        window.clearInterval(timer);
      }
    }, 55);

    return () => window.clearInterval(timer);
  }, [target, trigger, rowDelay]);

  const displayCells = reduced
    ? target.split("").map((char) => ({ char, tick: 0 }))
    : cells;

  const sizeClass =
    size === "hero"
      ? "h-[42px] w-[28px] text-[24px] rounded-[6px] sm:h-[52px] sm:w-[35px] sm:text-[30px] lg:h-[58px] lg:w-[39px] lg:text-[33px]"
      : size === "panel"
        ? "h-[24px] w-[15px] text-[11px] rounded-[3px]"
        : size === "mobile"
          ? "h-[22px] w-[12.5px] text-[10px] rounded-[3px]"
          : "h-[25px] w-[14px] text-[11px] rounded-[3px] 2xl:h-[26px] 2xl:w-[15px] 2xl:text-[12px]";

  const toneClass =
    tone === "yellow"
      ? "bg-[#111D30] text-[#FFCC0D] border-white/10"
      : tone === "activeRow"
        ? "bg-[#0F1B2E] text-[#FFCC0D] border-[#0B1626]/40"
        : "bg-[#111D30] text-[#E6EEF6] border-white/[0.08]";

  return (
    <span
      role="text"
      aria-label={text.trim()}
      className={cn(
        "inline-flex items-center font-mono font-bold tabular-nums",
        size === "hero" ? "gap-[4px]" : "gap-[2px]",
        className,
      )}
    >
      {displayCells.map((cell, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          className={cn(
            "relative inline-flex shrink-0 items-center justify-center overflow-hidden border shadow-[inset_0_-2px_4px_rgba(0,0,0,0.45)]",
            sizeClass,
            toneClass,
          )}
        >
          {/* Horizontal split crease */}
          <span className="pointer-events-none absolute inset-x-0 top-1/2 z-10 h-px bg-black/55" />

          {/* Active cell flip overlay */}
          {animateFlip && cell.tick > 0 ? (
            <span
              key={cell.tick}
              className={cn(
                "pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-white/[0.08]",
                cell.tick % 2 === 0 ? "flap-flip-a" : "flap-flip-b",
              )}
            />
          ) : null}

          <span className="relative z-0 leading-none">{cell.char}</span>
        </span>
      ))}
    </span>
  );
}
