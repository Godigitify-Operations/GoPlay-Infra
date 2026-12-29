"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  LuChevronLeft,
  LuChevronRight,
  LuMaximize2,
  LuMinimize2,
  LuMoveHorizontal,
  LuPause,
  LuPlay,
  LuX,
  LuZoomIn,
  LuZoomOut,
} from "react-icons/lu";

import { cn } from "@/lib/utils";

import type { ShopModel3D } from "../../types";
import { DevTodoChip } from "./dev-todo-chip";

type Product3DProps = {
  model: ShopModel3D;
  productName: string;
  colourName: string;
  colourHex: string;
  bgTint: string;
  previewName?: string;
  previewNumber?: string;
  previewLogoUrl?: string | null;
  previewEngravingLines?: readonly string[];
  onClose: () => void;
};

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Shirt 3D mesh mock-up: layered front, thickness slices, and back face with live text & logo. */
function ShirtMesh({
  colourHex,
  previewName,
  previewNumber,
  previewLogoUrl,
}: {
  colourHex: string;
  previewName: string;
  previewNumber: string;
  previewLogoUrl?: string | null;
}) {
  const isLight = colourHex.toUpperCase() === "#FFFFFF";
  const ink = isLight ? "#142438" : "#FFFFFF";
  const trim = isLight ? "#CBD5E1" : "rgba(255,255,255,0.22)";
  const sideColor = isLight ? "#E2E8F0" : "#0B1626";
  const path =
    "M82 22L28 54L46 112L78 96V248C78 256 84 262 92 262H208C216 262 222 256 222 248V96L254 112L272 54L218 22L188 16C180 34 166 44 150 44C134 44 120 34 112 16L82 22Z";

  return (
    <div
      className="relative h-[284px] w-[300px] sm:h-[340px] sm:w-[356px]"
      style={{ transformStyle: "preserve-3d" }}
    >
      {/* Internal thickness slices give solid depth from side angles */}
      {[-10, -5, 0, 5, 10].map((z) => (
        <svg
          key={z}
          viewBox="0 0 300 284"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
          style={{ transform: `translateZ(${z}px)` }}
        >
          <path d={path} fill={sideColor} fillOpacity={z === 0 ? 0.92 : 0.45} />
        </svg>
      ))}

      {/* FRONT face */}
      <div
        className="absolute inset-0"
        style={{
          transform: "translateZ(13px)",
          backfaceVisibility: "hidden",
        }}
      >
        <svg
          viewBox="0 0 300 284"
          fill="none"
          aria-hidden="true"
          className="h-full w-full drop-shadow-[0_18px_30px_rgba(11,22,38,0.22)]"
        >
          <path
            d={path}
            fill={colourHex}
            stroke={trim}
            strokeWidth="2.5"
            strokeLinejoin="round"
            className="transition-[fill] duration-300"
          />
          {/* Subtle V-neck collar */}
          <path
            d="M112 16L150 62L188 16"
            stroke={trim}
            strokeWidth="3"
            fill="none"
          />
          {/* Soft fabric shading */}
          <path
            d="M78 96V248C78 256 84 262 92 262H150V44C134 44 120 34 112 16L82 22L28 54L46 112L78 96Z"
            fill="#FFFFFF"
            fillOpacity={isLight ? 0.14 : 0.08}
          />
          {/* Chest logo badge */}
          {!previewLogoUrl && (
            <g>
              <rect
                x="166"
                y="96"
                width="38"
                height="24"
                rx="4"
                fill="rgba(255,255,255,0.92)"
              />
              <text
                x="185"
                y="112"
                textAnchor="middle"
                fill="#142438"
                fontSize="8.5"
                fontWeight="800"
                letterSpacing="0.8"
              >
                LOGO
              </text>
            </g>
          )}
        </svg>

        {previewLogoUrl && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={previewLogoUrl}
            alt="Uploaded chest logo"
            className="absolute top-[33.5%] left-[55.5%] h-[28px] w-[42px] object-contain"
          />
        )}
      </div>

      {/* BACK face */}
      <div
        className="absolute inset-0"
        style={{
          transform: "rotateY(180deg) translateZ(13px)",
          backfaceVisibility: "hidden",
        }}
      >
        <svg
          viewBox="0 0 300 284"
          fill="none"
          aria-hidden="true"
          className="h-full w-full drop-shadow-[0_18px_30px_rgba(11,22,38,0.22)]"
        >
          <path
            d={path}
            fill={colourHex}
            stroke={trim}
            strokeWidth="2.5"
            strokeLinejoin="round"
            className="transition-[fill] duration-300"
          />
          <path
            d="M112 16C122 28 136 32 150 32C164 32 178 28 188 16"
            stroke={trim}
            strokeWidth="3"
          />
          {/* Live player name */}
          <text
            x="150"
            y="108"
            textAnchor="middle"
            fill={ink}
            fontSize="19"
            fontWeight="800"
            letterSpacing="2.2"
          >
            {previewName.toUpperCase()}
          </text>
          {/* Live player number */}
          <text
            x="150"
            y="204"
            textAnchor="middle"
            fill={ink}
            fontSize="88"
            fontWeight="800"
            letterSpacing="-4"
          >
            {previewNumber}
          </text>
        </svg>
      </div>
    </div>
  );
}

/** Trophy 3D mock-up with live engraving plate. */
function TrophyMesh({
  colourHex,
  lines,
}: {
  colourHex: string;
  lines: readonly string[];
}) {
  const plateLine1 = lines[0]?.trim() || "ANNUAL SPORTS DAY";
  const plateLine2 = lines[1]?.trim() || "CHAMPION 2026";
  const cupFill = colourHex === "#FFFFFF" ? "#CBD5E1" : "#E6B800";

  return (
    <div
      className="relative h-[290px] w-[240px]"
      style={{ transformStyle: "preserve-3d" }}
    >
      {[-8, -4, 0, 4, 8].map((z) => (
        <svg
          key={z}
          viewBox="0 0 240 290"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
          style={{ transform: `translateZ(${z}px)` }}
        >
          <path
            d="M68 38H172V104C172 138 148 162 120 162C92 162 68 138 68 104V38Z"
            fill="#9A7800"
            fillOpacity={0.5}
          />
          <rect x="64" y="218" width="112" height="48" rx="6" fill="#0B1626" />
        </svg>
      ))}
      <div
        className="absolute inset-0"
        style={{ transform: "translateZ(12px)", backfaceVisibility: "hidden" }}
      >
        <svg viewBox="0 0 240 290" fill="none" className="h-full w-full">
          <path
            d="M68 58H42C42 96 58 118 76 122M172 58H198C198 96 182 118 164 122"
            stroke={cupFill}
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M68 38H172V104C172 138 148 162 120 162C92 162 68 138 68 104V38Z"
            fill={cupFill}
          />
          <rect x="108" y="160" width="24" height="42" fill="#C9A000" />
          <rect x="86" y="198" width="68" height="22" rx="4" fill="#B58E00" />
          <rect x="64" y="218" width="112" height="48" rx="6" fill="#142438" />
          <rect x="76" y="229" width="88" height="26" rx="4" fill="#FFCC0D" />
          <text x="120" y="241" textAnchor="middle" fill="#142438" fontSize="6.8" fontWeight="800">
            {plateLine1.slice(0, 20)}
          </text>
          <text x="120" y="250" textAnchor="middle" fill="#142438" fontSize="6.2" fontWeight="700">
            {plateLine2.slice(0, 20)}
          </text>
        </svg>
      </div>
      <div
        className="absolute inset-0"
        style={{ transform: "rotateY(180deg) translateZ(12px)", backfaceVisibility: "hidden" }}
      >
        <svg viewBox="0 0 240 290" fill="none" className="h-full w-full">
          <path
            d="M68 58H42C42 96 58 118 76 122M172 58H198C198 96 182 118 164 122"
            stroke={cupFill}
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M68 38H172V104C172 138 148 162 120 162C92 162 68 138 68 104V38Z"
            fill={cupFill}
          />
          <rect x="108" y="160" width="24" height="42" fill="#C9A000" />
          <rect x="86" y="198" width="68" height="22" rx="4" fill="#B58E00" />
          <rect x="64" y="218" width="112" height="48" rx="6" fill="#142438" />
        </svg>
      </div>
    </div>
  );
}

/** Furniture 3D mock-up (desk & bench). */
function FurnitureMesh({ colourHex }: { colourHex: string }) {
  const frameColor = colourHex === "#FFFFFF" ? "#475569" : colourHex;
  return (
    <div
      className="relative h-[240px] w-[300px]"
      style={{ transformStyle: "preserve-3d" }}
    >
      {[-14, -7, 0, 7, 14].map((z) => (
        <svg
          key={z}
          viewBox="0 0 300 240"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
          style={{ transform: `translateZ(${z}px)` }}
        >
          <rect x="40" y="68" width="220" height="20" rx="5" fill="#C99659" />
          <rect x="64" y="142" width="172" height="16" rx="4" fill="#B5854D" />
          <path
            d="M62 88V204M238 88V204"
            stroke={frameColor}
            strokeWidth="10"
            strokeLinecap="round"
          />
        </svg>
      ))}
    </div>
  );
}

export function Product3D({
  model,
  productName,
  colourName,
  colourHex,
  bgTint,
  previewName,
  previewNumber,
  previewLogoUrl,
  previewEngravingLines = [],
  onClose,
}: Product3DProps) {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => true,
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const [yaw, setYaw] = useState(14);
  const [pitch, setPitch] = useState(6);
  const [zoom, setZoom] = useState(1);
  const [spinning, setSpinning] = useState(!reducedMotion);
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [hintHidden, setHintHidden] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  const dragStart = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);
  const resumeTimerRef = useRef<number>(0);

  // Auto-rotate ~40 deg/sec (1 turn per 9s), paused on hover/drag/reduced motion.
  useEffect(() => {
    if (!spinning || hovered || dragging || reducedMotion) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setYaw((prev) => (prev + dt * 40) % 360);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [spinning, hovered, dragging, reducedMotion]);

  useEffect(() => {
    return () => window.clearTimeout(resumeTimerRef.current);
  }, []);

  function pauseTemporarily() {
    window.clearTimeout(resumeTimerRef.current);
    setSpinning(false);
    if (!reducedMotion) {
      resumeTimerRef.current = window.setTimeout(() => setSpinning(true), 4000);
    }
  }

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    setHintHidden(true);
    window.clearTimeout(resumeTimerRef.current);
    dragStart.current = { x: e.clientX, y: e.clientY, yaw, pitch };
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragging || !dragStart.current) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    setYaw((dragStart.current.yaw + dx * 0.65) % 360);
    setPitch(Math.max(-14, Math.min(22, dragStart.current.pitch - dy * 0.25)));
  }

  function onPointerUp() {
    if (!dragging) return;
    setDragging(false);
    dragStart.current = null;
    if (!reducedMotion) {
      resumeTimerRef.current = window.setTimeout(() => setSpinning(true), 4000);
    }
  }

  function onWheel(e: React.WheelEvent) {
    e.preventDefault();
    setZoom((z) => Math.max(0.8, Math.min(1.45, z - e.deltaY * 0.0012)));
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      if (fullscreen) setFullscreen(false);
      else onClose();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setYaw((y) => y - 20);
      pauseTemporarily();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setYaw((y) => y + 20);
      pauseTemporarily();
    } else if (e.key === "+" || e.key === "=") {
      setZoom((z) => Math.min(1.45, z + 0.1));
    } else if (e.key === "-") {
      setZoom((z) => Math.max(0.8, z - 0.1));
    }
  }

  function turnTo(targetYaw: number) {
    setSpinning(false);
    setHintHidden(true);
    setYaw(targetYaw);
    setPitch(4);
  }

  const normalizedYaw = ((yaw % 360) + 360) % 360;
  const showingBack = normalizedYaw > 90 && normalizedYaw < 270;

  return (
    <div
      ref={stageRef}
      tabIndex={0}
      role="region"
      aria-label={`3D view of ${productName}, ${colourName}`}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
      style={{
        background: `radial-gradient(circle at 50% 42%, #FFFFFF 0%, ${bgTint} 74%)`,
      }}
      className={cn(
        "pdp-3d-enter relative flex w-full select-none flex-col items-center justify-center overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-[#0033B8]",
        dragging ? "cursor-grabbing" : "cursor-grab",
        fullscreen
          ? "fixed inset-0 z-[100] h-screen w-screen rounded-none"
          : "h-[380px] sm:h-[520px] sm:rounded-[24px] lg:h-[620px] lg:rounded-[28px]",
      )}
    >
      {/* Hint pill at top */}
      <div
        className={cn(
          "pointer-events-none absolute top-4 left-1/2 z-20 -translate-x-1/2 transition-opacity duration-300",
          hintHidden ? "opacity-0" : "opacity-100",
        )}
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#142438]/88 px-3.5 py-1.5 text-[11.5px] font-bold whitespace-nowrap text-white shadow-sm backdrop-blur-sm">
          <LuMoveHorizontal aria-hidden className="size-3.5 text-[#FFCC0D]" />
          <span className="sm:hidden">Drag to turn · pinch to zoom</span>
          <span className="hidden sm:inline">Drag to turn · scroll to zoom</span>
        </span>
      </div>

      {/* Dev-only indicator until real GLB files are uploaded */}
      <div className="pointer-events-none absolute top-4 right-4 z-20">
        <DevTodoChip label="3D preview · GLB pending" />
      </div>

      {/* 3D turntable stage */}
      <div
        className="relative flex items-center justify-center"
        style={{ perspective: "1100px" }}
      >
        <div
          style={{
            transform: `scale(${zoom}) rotateX(${pitch}deg) rotateY(${yaw}deg)`,
            transformStyle: "preserve-3d",
            transition: dragging
              ? "none"
              : spinning
                ? "transform 0.08s linear"
                : "transform 0.65s cubic-bezier(0.2, 0.8, 0.2, 1)",
          }}
        >
          {model.kind === "shirt" ? (
            <ShirtMesh
              colourHex={colourHex}
              previewName={previewName?.trim() || "YOUR NAME"}
              previewNumber={previewNumber?.trim() || "10"}
              previewLogoUrl={previewLogoUrl}
            />
          ) : model.kind === "trophy" ? (
            <TrophyMesh
              colourHex={colourHex}
              lines={previewEngravingLines}
            />
          ) : (
            <FurnitureMesh colourHex={colourHex} />
          )}
        </div>

        {/* Soft floor shadow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-7 left-1/2 h-5 w-[180px] -translate-x-1/2 rounded-full bg-[#142438]/14 blur-md"
        />
      </div>

      {/* Pulsing hotspots matching the visible side */}
      {model.hotspots.map((spot) => {
        const isVisible =
          (spot.side === "front" && !showingBack) ||
          (spot.side === "back" && showingBack);
        if (!isVisible) return null;

        return (
          <button
            key={spot.id}
            type="button"
            aria-label={spot.label}
            onClick={(e) => {
              e.stopPropagation();
              turnTo(spot.side === "back" ? 180 : 0);
            }}
            style={{ left: `${spot.xPct}%`, top: `${spot.yPct}%` }}
            className="absolute z-10 flex -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center gap-1.5"
          >
            <span className="relative flex size-4 items-center justify-center">
              <span
                aria-hidden="true"
                className="pdp-hotspot-pulse absolute inset-0 rounded-full bg-[#FFCC0D]"
              />
              <span className="relative size-2.5 rounded-full bg-[#FFCC0D] ring-2 ring-[#142438]" />
            </span>
            <span className="rounded-full bg-[#142438]/90 px-2.5 py-1 text-[11px] font-bold whitespace-nowrap text-white shadow-sm">
              {spot.label}
            </span>
          </button>
        );
      })}

      {/* Controls pill at bottom */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute bottom-4 left-1/2 z-20 flex max-w-[calc(100%-24px)] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full border border-[#DCE3EA] bg-white/95 p-1.5 shadow-[0_12px_28px_-12px_rgba(20,36,56,0.28)] backdrop-blur-md"
      >
        <button
          type="button"
          onClick={() => {
            setYaw((y) => y - 45);
            pauseTemporarily();
          }}
          aria-label="Turn 45 degrees left"
          className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#142438] hover:bg-[#F2F5F9]"
        >
          <LuChevronLeft aria-hidden className="size-4" />
        </button>

        <button
          type="button"
          onClick={() => setSpinning((s) => !s)}
          aria-pressed={spinning}
          className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#142438] px-3 text-[12px] font-bold text-white"
        >
          {spinning ? (
            <LuPause aria-hidden className="size-3" />
          ) : (
            <LuPlay aria-hidden className="size-3" />
          )}
          <span>Spin</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setYaw((y) => y + 45);
            pauseTemporarily();
          }}
          aria-label="Turn 45 degrees right"
          className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#142438] hover:bg-[#F2F5F9]"
        >
          <LuChevronRight aria-hidden className="size-4" />
        </button>

        <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-[#E3E9EF]" />

        <button
          type="button"
          onClick={() => turnTo(0)}
          className={cn(
            "h-8 shrink-0 cursor-pointer rounded-full px-2.5 text-[12px] font-bold transition-colors",
            !showingBack
              ? "bg-[#EEF3FD] text-[#0033B8]"
              : "text-[#4A5B73] hover:bg-[#F2F5F9]",
          )}
        >
          Front
        </button>
        <button
          type="button"
          onClick={() => turnTo(180)}
          className={cn(
            "h-8 shrink-0 cursor-pointer rounded-full px-2.5 text-[12px] font-bold transition-colors",
            showingBack
              ? "bg-[#EEF3FD] text-[#0033B8]"
              : "text-[#4A5B73] hover:bg-[#F2F5F9]",
          )}
        >
          Back
        </button>

        <span
          aria-hidden="true"
          className="mx-0.5 hidden h-5 w-px bg-[#E3E9EF] sm:block"
        />

        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.8, z - 0.15))}
          aria-label="Zoom out"
          className="hidden size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#142438] hover:bg-[#F2F5F9] sm:inline-flex"
        >
          <LuZoomOut aria-hidden className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(1.45, z + 0.15))}
          aria-label="Zoom in"
          className="hidden size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#142438] hover:bg-[#F2F5F9] sm:inline-flex"
        >
          <LuZoomIn aria-hidden className="size-4" />
        </button>

        <button
          type="button"
          onClick={() => setFullscreen((f) => !f)}
          aria-label={fullscreen ? "Exit full screen" : "Full screen 3D view"}
          className="hidden size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#142438] hover:bg-[#F2F5F9] sm:inline-flex"
        >
          {fullscreen ? (
            <LuMinimize2 aria-hidden className="size-4" />
          ) : (
            <LuMaximize2 aria-hidden className="size-4" />
          )}
        </button>

        <button
          type="button"
          onClick={onClose}
          aria-label="Back to photos"
          className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#4A5B73] hover:bg-[#FEF2F2] hover:text-[#E6222E]"
        >
          <LuX aria-hidden className="size-4" />
        </button>
      </div>
    </div>
  );
}
