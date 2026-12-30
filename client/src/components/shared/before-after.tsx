"use client";

import Image from "next/image";
import { useEffect, useImperativeHandle, useRef, useState, type ReactNode, type Ref } from "react";
import { LuChevronsLeftRight } from "react-icons/lu";

import { gsap, MOTION } from "@/lib/gsap";
import { cn } from "@/lib/utils";

export type BeforeAfterHandle = {
  setPosition: (pos: number) => void;
  getPosition: () => number;
};

type BeforeAfterProps = {
  before?: string;
  after?: string;
  altBefore?: string;
  altAfter?: string;
  beforeContent?: ReactNode;
  afterContent?: ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  start?: number;
  sizes?: string;
  className?: string;
  ariaLabel?: string;
  step?: number;
  showLabels?: boolean;
  showDivider?: boolean;
  dividerClassName?: string;
  renderDivider?: (pos: number, dragging: boolean) => ReactNode;
  onUserInteract?: () => void;
  onDragStart?: () => void;
  onDragEnd?: () => void;
  ref?: Ref<BeforeAfterHandle>;
};

const clipFor = (pos: number) => `inset(0 ${100 - pos}% 0 0)`;

export function BeforeAfter({
  before,
  after,
  altBefore = "Before construction",
  altAfter = "After construction",
  beforeContent,
  afterContent,
  beforeLabel = "BEFORE",
  afterLabel = "AFTER",
  start = 46,
  sizes = "(min-width: 1024px) 92vw, 100vw",
  className,
  ariaLabel = "Before and after slider",
  step = 1,
  showLabels = true,
  showDivider = true,
  dividerClassName,
  renderDivider,
  onUserInteract,
  onDragStart,
  onDragEnd,
  ref,
}: BeforeAfterProps) {
  const [pos, setPos] = useState(start);
  const [dragging, setDragging] = useState(false);
  const posRef = useRef(start);

  useEffect(() => {
    posRef.current = pos;
  }, [pos]);

  useImperativeHandle(ref, () => ({
    setPosition: (next: number) => {
      const clamped = gsap.utils.clamp(0, 100, next);
      posRef.current = clamped;
      setPos(clamped);
    },
    getPosition: () => posRef.current,
  }));

  const updatePos = (next: number) => {
    const clamped = gsap.utils.clamp(0, 100, next);
    posRef.current = clamped;
    setPos(clamped);
  };

  const rounded = Math.round(pos);
  const valueText =
    rounded <= 0
      ? "After"
      : rounded >= 100
        ? "Before"
        : `${rounded}% before, ${100 - rounded}% after`;

  return (
    <div
      data-before-after
      className={cn(
        "relative h-full w-full overflow-hidden select-none",
        className,
      )}
    >
      {/* After layer (full base) */}
      <div className="absolute inset-0">
        {afterContent ? (
          afterContent
        ) : after ? (
          <Image
            src={after}
            alt={altAfter}
            fill
            sizes={sizes}
            className="object-cover"
            draggable={false}
          />
        ) : null}
      </div>

      {/* Before layer (clipped) */}
      <div
        className="absolute inset-0 will-change-[clip-path]"
        style={{ clipPath: clipFor(pos) }}
      >
        {beforeContent ? (
          beforeContent
        ) : before ? (
          <Image
            src={before}
            alt={altBefore}
            fill
            sizes={sizes}
            className="object-cover"
            draggable={false}
          />
        ) : null}
      </div>

      {/* Corner labels */}
      {showLabels ? (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-4 left-4 z-10 rounded-full bg-[#142438]/75 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.12em] text-white uppercase backdrop-blur-md md:top-5 md:left-5"
          >
            {beforeLabel}
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-4 right-4 z-10 rounded-full bg-[#FFCC0D] px-3.5 py-1.5 text-[11px] font-bold tracking-[0.12em] text-[#142438] uppercase shadow-sm md:top-5 md:right-5"
          >
            {afterLabel}
          </span>
        </>
      ) : null}

      {/* Divider line & knob (or custom slot for Hero) */}
      {renderDivider ? (
        renderDivider(pos, dragging)
      ) : showDivider ? (
        <>
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-0 z-10 w-[3px] -translate-x-1/2 bg-white shadow-[0_0_12px_rgba(0,0,0,0.28)]",
              dividerClassName,
            )}
            style={{ left: `${pos}%` }}
          />

          <div
            data-knob
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-1/2 z-10 grid size-[52px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[#142438] shadow-[0_10px_28px_rgba(20,36,56,0.28)] transition-transform duration-150 md:size-[58px]",
              dragging && "scale-[1.08]",
              "motion-reduce:!transition-none",
            )}
            style={{ left: `${pos}%` }}
          >
            <LuChevronsLeftRight className="size-5 md:size-6" strokeWidth={2.2} />
          </div>
        </>
      ) : null}

      {/* Native accessible range control */}
      <input
        type="range"
        min={0}
        max={100}
        step={step}
        value={pos}
        aria-label={ariaLabel}
        aria-valuetext={valueText}
        onChange={(e) => {
          onUserInteract?.();
          updatePos(Number(e.target.value));
        }}
        onPointerDown={() => {
          onUserInteract?.();
          onDragStart?.();
          setDragging(true);
        }}
        onPointerUp={() => {
          onDragEnd?.();
          setDragging(false);
        }}
        onPointerCancel={() => {
          onDragEnd?.();
          setDragging(false);
        }}
        onKeyDown={() => {
          onUserInteract?.();
        }}
        className="peer absolute inset-0 z-[15] h-full w-full cursor-ew-resize opacity-0"
      />

      {/* Visible keyboard focus ring mirroring input focus */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 rounded-[inherit] ring-0 ring-[#0033B8] ring-inset transition-shadow peer-focus-visible:ring-4"
      />
    </div>
  );
}

/** Shared helper for one-time entrance nudge animations. */
export function runBeforeAfterNudge(
  handle: BeforeAfterHandle | null,
  start = 46,
) {
  if (!handle || window.matchMedia(MOTION.reducedQuery).matches) return null;
  const proxy = { pos: start };
  const onUpdate = () => handle.setPosition(proxy.pos);
  return gsap
    .timeline({ defaults: { ease: "sine.inOut", onUpdate } })
    .to(proxy, { pos: 60, duration: 0.55 })
    .to(proxy, { pos: 40, duration: 0.6 })
    .to(proxy, { pos: start, duration: 0.45 });
}
