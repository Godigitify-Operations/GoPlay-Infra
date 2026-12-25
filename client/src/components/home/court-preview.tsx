"use client";

import { useGSAP } from "@gsap/react";
import { useRef } from "react";

import { gsap, MOTION } from "@/lib/gsap";

export type CourtPreviewType = "basketball" | "tennis" | "pickleball";

type CourtPreviewProps = {
  court: CourtPreviewType;
  areaHex: string;
  areaName: string;
  surroundHex: string;
  surroundName: string;
  lineHex: string;
  lineName: string;
};

const COURT_LABELS: Record<CourtPreviewType, string> = {
  basketball: "Basketball court",
  tennis: "Tennis court",
  pickleball: "Pickleball court",
};

export function CourtPreview({
  court,
  areaHex,
  areaName,
  surroundHex,
  surroundName,
  lineHex,
  lineName,
}: CourtPreviewProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const svg = svgRef.current;
      if (!svg) return;
      const lines = svg.querySelectorAll<SVGElement>("[data-court-line]");
      if (!lines.length) return;

      if (window.matchMedia(MOTION.reducedQuery).matches) {
        gsap.set(lines, { drawSVG: "100%", opacity: 1 });
        return;
      }

      gsap.fromTo(
        lines,
        { drawSVG: "0%", opacity: 0.4 },
        {
          drawSVG: "100%",
          opacity: 1,
          duration: 0.72,
          stagger: 0.035,
          ease: "power2.out",
        },
      );
    },
    { scope: svgRef, dependencies: [court] },
  );

  const label = `${COURT_LABELS[court]}, ${areaName} with ${surroundName} surround and ${lineName.toLowerCase()} lines`;
  const strokeTransition = "stroke 0.5s ease";
  const fillTransition = "fill 0.5s ease";

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 600 360"
      role="img"
      aria-label={label}
      className="mx-auto h-auto max-h-[380px] w-full select-none drop-shadow-[0_12px_20px_rgba(20,36,56,0.16)]"
    >
      {/* Outer surround */}
      <rect
        x="8"
        y="8"
        width="584"
        height="344"
        rx="14"
        fill={surroundHex}
        style={{ transition: fillTransition }}
        className="motion-reduce:!transition-none"
      />

      {court === "basketball" ? (
        <g>
          {/* Main playing area */}
          <rect
            x="64"
            y="46"
            width="472"
            height="268"
            fill={areaHex}
            style={{ transition: fillTransition }}
            className="motion-reduce:!transition-none"
          />
          {/* Left painted key */}
          <rect
            x="64"
            y="132"
            width="92"
            height="96"
            fill={surroundHex}
            style={{ transition: fillTransition }}
            className="motion-reduce:!transition-none"
          />
          {/* Right painted key */}
          <rect
            x="444"
            y="132"
            width="92"
            height="96"
            fill={surroundHex}
            style={{ transition: fillTransition }}
            className="motion-reduce:!transition-none"
          />

          {/* Court lines */}
          <g fill="none" stroke={lineHex} strokeWidth="3.2" strokeLinecap="round">
            <path
              data-court-line
              pathLength={1}
              d="M64 46 H536 V314 H64 Z"
              style={{ transition: strokeTransition }}
              className="motion-reduce:!transition-none"
            />
            <path
              data-court-line
              pathLength={1}
              d="M300 46 V314"
              style={{ transition: strokeTransition }}
              className="motion-reduce:!transition-none"
            />
            <circle
              data-court-line
              pathLength={1}
              cx="300"
              cy="180"
              r="37"
              style={{ transition: strokeTransition }}
              className="motion-reduce:!transition-none"
            />
            {/* Keys */}
            <path
              data-court-line
              pathLength={1}
              d="M64 132 H156 V228 H64"
              style={{ transition: strokeTransition }}
              className="motion-reduce:!transition-none"
            />
            <path
              data-court-line
              pathLength={1}
              d="M536 132 H444 V228 H536"
              style={{ transition: strokeTransition }}
              className="motion-reduce:!transition-none"
            />
            {/* Free-throw circles */}
            <circle
              data-court-line
              pathLength={1}
              cx="156"
              cy="180"
              r="34"
              style={{ transition: strokeTransition }}
              className="motion-reduce:!transition-none"
            />
            <circle
              data-court-line
              pathLength={1}
              cx="444"
              cy="180"
              r="34"
              style={{ transition: strokeTransition }}
              className="motion-reduce:!transition-none"
            />
            {/* 3-point arcs */}
            <path
              data-court-line
              pathLength={1}
              d="M64 70 H116 A114 114 0 0 1 116 290 H64"
              style={{ transition: strokeTransition }}
              className="motion-reduce:!transition-none"
            />
            <path
              data-court-line
              pathLength={1}
              d="M536 70 H484 A114 114 0 0 0 484 290 H536"
              style={{ transition: strokeTransition }}
              className="motion-reduce:!transition-none"
            />
          </g>
        </g>
      ) : null}

      {court === "tennis" ? (
        <g>
          {/* Doubles playing area */}
          <rect
            x="64"
            y="60"
            width="472"
            height="240"
            fill={areaHex}
            style={{ transition: fillTransition }}
            className="motion-reduce:!transition-none"
          />

          <g fill="none" stroke={lineHex} strokeWidth="3" strokeLinecap="round">
            {/* Outer doubles boundary */}
            <path
              data-court-line
              pathLength={1}
              d="M64 60 H536 V300 H64 Z"
              style={{ transition: strokeTransition }}
              className="motion-reduce:!transition-none"
            />
            {/* Singles sidelines */}
            <path
              data-court-line
              pathLength={1}
              d="M64 92 H536"
              style={{ transition: strokeTransition }}
              className="motion-reduce:!transition-none"
            />
            <path
              data-court-line
              pathLength={1}
              d="M64 268 H536"
              style={{ transition: strokeTransition }}
              className="motion-reduce:!transition-none"
            />
            {/* Service lines */}
            <path
              data-court-line
              pathLength={1}
              d="M174 92 V268"
              style={{ transition: strokeTransition }}
              className="motion-reduce:!transition-none"
            />
            <path
              data-court-line
              pathLength={1}
              d="M426 92 V268"
              style={{ transition: strokeTransition }}
              className="motion-reduce:!transition-none"
            />
            {/* Center service line */}
            <path
              data-court-line
              pathLength={1}
              d="M174 180 H426"
              style={{ transition: strokeTransition }}
              className="motion-reduce:!transition-none"
            />
            {/* Center baseline marks */}
            <path
              data-court-line
              pathLength={1}
              d="M64 180 H76 M524 180 H536"
              style={{ transition: strokeTransition }}
              className="motion-reduce:!transition-none"
            />
          </g>

          {/* Net */}
          <line
            x1="300"
            y1="42"
            x2="300"
            y2="318"
            stroke="#142438"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.82"
          />
          <line
            x1="300"
            y1="42"
            x2="300"
            y2="318"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeDasharray="6 6"
          />
        </g>
      ) : null}

      {court === "pickleball" ? (
        <g>
          {/* Main court playing area */}
          <rect
            x="92"
            y="64"
            width="416"
            height="232"
            fill={areaHex}
            style={{ transition: fillTransition }}
            className="motion-reduce:!transition-none"
          />
          {/* Non-volley zone (kitchen) in surround colour */}
          <rect
            x="234"
            y="64"
            width="132"
            height="232"
            fill={surroundHex}
            style={{ transition: fillTransition }}
            className="motion-reduce:!transition-none"
          />

          <g fill="none" stroke={lineHex} strokeWidth="3.2" strokeLinecap="round">
            <path
              data-court-line
              pathLength={1}
              d="M92 64 H508 V296 H92 Z"
              style={{ transition: strokeTransition }}
              className="motion-reduce:!transition-none"
            />
            {/* Kitchen lines */}
            <path
              data-court-line
              pathLength={1}
              d="M234 64 V296"
              style={{ transition: strokeTransition }}
              className="motion-reduce:!transition-none"
            />
            <path
              data-court-line
              pathLength={1}
              d="M366 64 V296"
              style={{ transition: strokeTransition }}
              className="motion-reduce:!transition-none"
            />
            {/* Center service lines */}
            <path
              data-court-line
              pathLength={1}
              d="M92 180 H234"
              style={{ transition: strokeTransition }}
              className="motion-reduce:!transition-none"
            />
            <path
              data-court-line
              pathLength={1}
              d="M366 180 H508"
              style={{ transition: strokeTransition }}
              className="motion-reduce:!transition-none"
            />
          </g>

          {/* Net */}
          <line
            x1="300"
            y1="48"
            x2="300"
            y2="312"
            stroke="#142438"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.82"
          />
          <line
            x1="300"
            y1="48"
            x2="300"
            y2="312"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeDasharray="5 5"
          />
        </g>
      ) : null}
    </svg>
  );
}
