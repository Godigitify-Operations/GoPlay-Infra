"use client";

import type { PlannerSportId } from "@/content/home";
import { cn } from "@/lib/utils";

type CourtSizerProps = {
  sportId: PlannerSportId;
  sportName: string;
  length: number;
  width: number;
  fill: string;
  edge: string;
  line: string;
  className?: string;
};

const inrNum = new Intl.NumberFormat("en-IN");

function CourtMarkings({
  sportId,
  line,
}: {
  sportId: PlannerSportId;
  line: string;
}) {
  const stroke = {
    stroke: line,
    fill: "none",
    strokeWidth: 1.8,
    vectorEffect: "non-scaling-stroke" as const,
  };

  if (sportId === "box-cricket") {
    return (
      <g>
        <rect x="6" y="7" width="88" height="86" {...stroke} />
        {/* Pitch strip */}
        <rect
          x="36"
          y="40"
          width="28"
          height="20"
          {...stroke}
          fill="rgba(255,255,255,0.14)"
        />
        <line x1="39" y1="40" x2="39" y2="60" {...stroke} />
        <line x1="61" y1="40" x2="61" y2="60" {...stroke} />
      </g>
    );
  }

  if (sportId === "basketball") {
    return (
      <g>
        <rect x="6" y="7" width="88" height="86" {...stroke} />
        <line x1="50" y1="7" x2="50" y2="93" {...stroke} />
        <ellipse cx="50" cy="50" rx="8" ry="13" {...stroke} />
        <rect x="6" y="34" width="18" height="32" {...stroke} />
        <rect x="76" y="34" width="18" height="32" {...stroke} />
        <path d="M6 15 H18 Q36 50 18 85 H6" {...stroke} />
        <path d="M94 15 H82 Q64 50 82 85 H94" {...stroke} />
      </g>
    );
  }

  if (sportId === "tennis") {
    return (
      <g>
        <rect x="6" y="7" width="88" height="86" {...stroke} />
        <line x1="6" y1="19" x2="94" y2="19" {...stroke} />
        <line x1="6" y1="81" x2="94" y2="81" {...stroke} />
        <line x1="27" y1="19" x2="27" y2="81" {...stroke} />
        <line x1="73" y1="19" x2="73" y2="81" {...stroke} />
        <line x1="27" y1="50" x2="73" y2="50" {...stroke} />
        <line x1="50" y1="4" x2="50" y2="96" stroke={line} strokeWidth="2.4" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
      </g>
    );
  }

  if (sportId === "pickleball") {
    return (
      <g>
        <rect x="10" y="9" width="80" height="82" {...stroke} />
        <line x1="36" y1="9" x2="36" y2="91" {...stroke} />
        <line x1="64" y1="9" x2="64" y2="91" {...stroke} />
        <line x1="10" y1="50" x2="36" y2="50" {...stroke} />
        <line x1="64" y1="50" x2="90" y2="50" {...stroke} />
        <line x1="50" y1="5" x2="50" y2="95" stroke={line} strokeWidth="2.4" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
      </g>
    );
  }

  // Football & Playground default classic court markings
  return (
    <g>
      <rect x="6" y="8" width="88" height="84" {...stroke} />
      <line x1="50" y1="8" x2="50" y2="92" {...stroke} />
      <ellipse cx="50" cy="50" rx="10" ry="16" {...stroke} />
      {sportId === "football" ? (
        <>
          <rect x="6" y="28" width="14" height="44" {...stroke} />
          <rect x="80" y="28" width="14" height="44" {...stroke} />
        </>
      ) : null}
    </g>
  );
}

export function CourtSizer({
  sportId,
  sportName,
  length,
  width,
  fill,
  edge,
  line,
  className,
}: CourtSizerProps) {
  const maxBoxW = 300;
  const maxBoxH = 195;
  const safeL = Math.max(4, length);
  const safeW = Math.max(3, width);
  const scale = Math.min(maxBoxW / safeL, maxBoxH / safeW);

  const planeW = Math.max(96, Math.round(safeL * scale));
  const planeH = Math.max(76, Math.round(safeW * scale));
  const sqft = Math.round(length * width * 10.7639);

  return (
    <div
      role="img"
      aria-label={`${sportName} plan, ${length} by ${width} metres, about ${inrNum.format(sqft)} square feet`}
      className={cn(
        "relative flex h-[255px] w-full items-center justify-center sm:h-[290px]",
        className,
      )}
      style={{ perspective: "920px" }}
    >
      {/* 3D tilted plane */}
      <div
        className="relative transition-[width,height,background-color,box-shadow] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:!transition-none"
        style={{
          width: `${planeW}px`,
          height: `${planeH}px`,
          backgroundColor: fill,
          backgroundImage:
            "repeating-linear-gradient(90deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 28px, transparent 28px, transparent 56px)",
          transform: "rotateX(54deg) rotateZ(-30deg)",
          transformStyle: "preserve-3d",
          borderRadius: "6px",
          boxShadow: `0 7px 0 ${edge}, 7px 14px 0 ${edge}, 0 38px 56px rgba(0, 0, 0, 0.55)`,
        }}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="h-full w-full"
        >
          <CourtMarkings sportId={sportId} line={line} />
        </svg>

        {/* Length measurement label along front edge */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 text-[14px] font-extrabold tracking-[0.04em] whitespace-nowrap text-[#FFCC0D] tabular-nums drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]"
        >
          {length} m
        </span>

        {/* Width measurement label along right edge */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -right-12 -translate-y-1/2 rotate-90 text-[14px] font-extrabold tracking-[0.04em] whitespace-nowrap text-[#FFCC0D] tabular-nums drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]"
        >
          {width} m
        </span>
      </div>
    </div>
  );
}
