"use client";

import type { GroundSurfaceKey } from "@/content/home";

export const STACK_VIEW_W = 760;
export const STACK_VIEW_H = 600;

const COS30 = 0.8660254;
const SIN30 = 0.5;
const SLAB_L = 330;
const SLAB_W = 205;
const ORIGIN_X = 398;
const BASE_Y = 486;

type Pt = [number, number];

function iso(u: number, v: number, z: number): Pt {
  return [
    ORIGIN_X - u * COS30 + v * COS30,
    BASE_Y - u * SIN30 - v * SIN30 - z,
  ];
}

function pts(list: Pt[]): string {
  return list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
}

function isoRectPath(
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  z: number,
): string {
  const a = iso(u0, v0, z);
  const b = iso(u1, v0, z);
  const c = iso(u1, v1, z);
  const d = iso(u0, v1, z);
  return `M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${b[0].toFixed(1)} ${b[1].toFixed(1)} L${c[0].toFixed(1)} ${c[1].toFixed(1)} L${d[0].toFixed(1)} ${d[1].toFixed(1)} Z`;
}

function isoLinePath(
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  z: number,
): string {
  const a = iso(u0, v0, z);
  const b = iso(u1, v1, z);
  return `M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
}

function isoCirclePath(
  cu: number,
  cv: number,
  r: number,
  z: number,
  segments = 36,
): string {
  let d = "";
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const [x, y] = iso(cu + Math.cos(t) * r, cv + Math.sin(t) * r, z);
    d += `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  return `${d}Z`;
}

type LayerSpec = {
  id: string;
  height: number;
  topFill: string;
  leftFill: string;
  rightFill: string;
  pipes?: boolean;
  isTurfCarpet?: boolean;
  isInfill?: boolean;
  isCourtTop?: boolean;
  isLinesOnly?: "turf" | "track";
};

const SURFACE_LAYERS: Record<GroundSurfaceKey, LayerSpec[]> = {
  turf: [
    {
      id: "soil",
      height: 46,
      topFill: "url(#pat-soil)",
      leftFill: "url(#pat-soil)",
      rightFill: "url(#pat-soil)",
    },
    {
      id: "drainage",
      height: 28,
      topFill: "url(#pat-geotextile)",
      leftFill: "url(#pat-geotextile)",
      rightFill: "url(#pat-geotextile)",
      pipes: true,
    },
    {
      id: "stone",
      height: 42,
      topFill: "url(#pat-stone)",
      leftFill: "url(#pat-stone)",
      rightFill: "url(#pat-stone)",
    },
    {
      id: "shock",
      height: 16,
      topFill: "url(#pat-shock)",
      leftFill: "url(#pat-shock)",
      rightFill: "url(#pat-shock)",
    },
    {
      id: "turf",
      height: 18,
      topFill: "url(#pat-turf)",
      leftFill: "url(#pat-turf-side)",
      rightFill: "url(#pat-turf-side)",
      isTurfCarpet: true,
    },
    {
      id: "infill",
      height: 4,
      topFill: "url(#pat-infill)",
      leftFill: "rgba(32, 82, 22, 0.72)",
      rightFill: "rgba(22, 62, 16, 0.85)",
      isInfill: true,
    },
    {
      id: "turf-lines",
      height: 0,
      topFill: "transparent",
      leftFill: "transparent",
      rightFill: "transparent",
      isLinesOnly: "turf",
    },
  ],
  court: [
    {
      id: "court-subbase",
      height: 54,
      topFill: "url(#pat-stone)",
      leftFill: "url(#pat-stone)",
      rightFill: "url(#pat-stone)",
    },
    {
      id: "court-concrete",
      height: 40,
      topFill: "url(#pat-concrete)",
      leftFill: "url(#pat-concrete)",
      rightFill: "url(#pat-concrete)",
    },
    {
      id: "court-primer",
      height: 9,
      topFill: "#4B5666",
      leftFill: "#3B4554",
      rightFill: "#2F3744",
    },
    {
      id: "court-resurfacer",
      height: 9,
      topFill: "#647284",
      leftFill: "#525F70",
      rightFill: "#424D5C",
    },
    {
      id: "court-cushion",
      height: 18,
      topFill: "url(#pat-shock)",
      leftFill: "url(#pat-shock)",
      rightFill: "url(#pat-shock)",
    },
    {
      id: "court-colour",
      height: 10,
      topFill: "#1B9800",
      leftFill: "#168000",
      rightFill: "#116600",
      isCourtTop: true,
    },
  ],
  track: [
    {
      id: "track-subbase",
      height: 54,
      topFill: "url(#pat-stone)",
      leftFill: "url(#pat-stone)",
      rightFill: "url(#pat-stone)",
      pipes: true,
    },
    {
      id: "track-asphalt",
      height: 38,
      topFill: "url(#pat-asphalt)",
      leftFill: "url(#pat-asphalt)",
      rightFill: "url(#pat-asphalt)",
    },
    {
      id: "track-rubber",
      height: 26,
      topFill: "url(#pat-shock)",
      leftFill: "url(#pat-shock)",
      rightFill: "url(#pat-shock)",
    },
    {
      id: "track-seal",
      height: 9,
      topFill: "#7A5238",
      leftFill: "#65432D",
      rightFill: "#523523",
    },
    {
      id: "track-top",
      height: 14,
      topFill: "url(#pat-epdm-red)",
      leftFill: "url(#pat-epdm-red)",
      rightFill: "url(#pat-epdm-red)",
    },
    {
      id: "track-lines",
      height: 0,
      topFill: "transparent",
      leftFill: "transparent",
      rightFill: "transparent",
      isLinesOnly: "track",
    },
  ],
};

export type LayerAnchor = {
  xPct: number;
  yPct: number;
};

function computeElevations(specs: LayerSpec[]): Array<{ z0: number; z1: number }> {
  let cursor = 0;
  return specs.map((spec) => {
    const z0 = cursor;
    const z1 = cursor + spec.height;
    cursor = z1;
    return { z0, z1 };
  });
}

export function getLayerAnchors(surface: GroundSurfaceKey): LayerAnchor[] {
  const specs = SURFACE_LAYERS[surface];
  const elevations = computeElevations(specs);
  return elevations.map(({ z0, z1 }) => {
    const midZ = (z0 + z1) / 2;
    const [x, y] = iso(0, SLAB_W * 0.62, midZ);
    return {
      xPct: (x / STACK_VIEW_W) * 100,
      yPct: (y / STACK_VIEW_H) * 100,
    };
  });
}

function DrainPipes({ z0, z1 }: { z0: number; z1: number }) {
  const midZ = (z0 + z1) / 2;
  const positions = [SLAB_L * 0.22, SLAB_L * 0.5, SLAB_L * 0.78];
  const radius = Math.min(8, (z1 - z0) * 0.28);

  return (
    <g>
      {positions.map((u, idx) => {
        const [cx, cy] = iso(u, 0, midZ);
        return (
          <g
            key={idx}
            transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) skewY(30)`}
          >
            <ellipse
              cx={0}
              cy={0}
              rx={radius * 1.15}
              ry={radius * 0.78}
              fill="#FFFFFF"
            />
            <ellipse
              cx={0}
              cy={0}
              rx={radius * 0.88}
              ry={radius * 0.58}
              fill="#0033B8"
            />
            <ellipse
              cx={0}
              cy={0}
              rx={radius * 0.42}
              ry={radius * 0.28}
              fill="#09162B"
            />
          </g>
        );
      })}
    </g>
  );
}

function TurfPitchLines({ z }: { z: number }) {
  const padU = 22;
  const padV = 18;
  const midU = SLAB_L / 2;
  const midV = SLAB_W / 2;
  const boxLen = 46;
  const boxHalfW = 48;
  const stroke = {
    stroke: "#FFFFFF",
    strokeWidth: 2.5,
    fill: "none",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <g data-lines="turf">
      <path
        pathLength={1}
        d={isoRectPath(padU, padV, SLAB_L - padU, SLAB_W - padV, z)}
        {...stroke}
      />
      <path
        pathLength={1}
        d={isoLinePath(midU, padV, midU, SLAB_W - padV, z)}
        {...stroke}
      />
      <path pathLength={1} d={isoCirclePath(midU, midV, 26, z)} {...stroke} />
      <path
        pathLength={1}
        d={isoRectPath(padU, midV - boxHalfW, padU + boxLen, midV + boxHalfW, z)}
        {...stroke}
      />
      <path
        pathLength={1}
        d={isoRectPath(
          SLAB_L - padU - boxLen,
          midV - boxHalfW,
          SLAB_L - padU,
          midV + boxHalfW,
          z,
        )}
        {...stroke}
      />
    </g>
  );
}

function AcrylicCourtTop({ z }: { z: number }) {
  const padU = 20;
  const padV = 18;
  const midU = SLAB_L / 2;
  const midV = SLAB_W / 2;
  const keyLen = 58;
  const keyHalfW = 34;

  const blueRect = isoRectPath(padU, padV, SLAB_L - padU, SLAB_W - padV, z);
  const stroke = {
    stroke: "#FFFFFF",
    strokeWidth: 2.5,
    fill: "none",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <g>
      <path d={blueRect} fill="#0033B8" />
      <g data-lines="court">
        <path pathLength={1} d={blueRect} {...stroke} />
        <path
          pathLength={1}
          d={isoLinePath(midU, padV, midU, SLAB_W - padV, z)}
          {...stroke}
        />
        <path pathLength={1} d={isoCirclePath(midU, midV, 24, z)} {...stroke} />
        <path
          pathLength={1}
          d={isoRectPath(padU, midV - keyHalfW, padU + keyLen, midV + keyHalfW, z)}
          {...stroke}
        />
        <path
          pathLength={1}
          d={isoRectPath(
            SLAB_L - padU - keyLen,
            midV - keyHalfW,
            SLAB_L - padU,
            midV + keyHalfW,
            z,
          )}
          {...stroke}
        />
      </g>
    </g>
  );
}

function RunningTrackLines({ z }: { z: number }) {
  const lanes = 6;
  const padV = 10;
  const stepV = (SLAB_W - padV * 2) / lanes;
  const stroke = {
    stroke: "#FFFFFF",
    strokeWidth: 2.2,
    fill: "none",
    strokeLinecap: "round" as const,
  };

  return (
    <g data-lines="track">
      {Array.from({ length: lanes + 1 }).map((_, idx) => {
        const v = padV + idx * stepV;
        return (
          <path
            key={idx}
            pathLength={1}
            d={isoLinePath(4, v, SLAB_L - 4, v, z)}
            {...stroke}
          />
        );
      })}
      <path
        pathLength={1}
        d={isoLinePath(SLAB_L - 76, padV, SLAB_L - 76, SLAB_W - padV, z)}
        stroke="#FFFFFF"
        strokeWidth={2.6}
        fill="none"
      />
    </g>
  );
}

type LayerStackProps = {
  surface: GroundSurfaceKey;
  activeStep: number;
};

export function LayerStack({ surface, activeStep }: LayerStackProps) {
  const specs = SURFACE_LAYERS[surface];
  const elevations = computeElevations(specs);

  const shadowPoly = pts([
    iso(12, 12, -2),
    iso(SLAB_L + 10, 12, -2),
    iso(SLAB_L + 10, SLAB_W + 10, -2),
    iso(12, SLAB_W + 10, -2),
  ]);

  return (
    <svg
      viewBox={`0 0 ${STACK_VIEW_W} ${STACK_VIEW_H}`}
      className="h-full w-full overflow-visible select-none"
      aria-hidden="true"
    >
      <defs>
        <filter id="stack-shadow" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="16" />
        </filter>

        {/* Soil */}
        <pattern id="pat-soil" width="28" height="28" patternUnits="userSpaceOnUse">
          <rect width="28" height="28" fill="#A67449" />
          <circle cx="5" cy="7" r="1.4" fill="#7D522F" />
          <circle cx="14" cy="4" r="1.1" fill="#C49368" />
          <circle cx="22" cy="10" r="1.6" fill="#6F4625" />
          <circle cx="9" cy="18" r="1.8" fill="#825632" />
          <circle cx="20" cy="21" r="1.2" fill="#BD8A5E" />
          <circle cx="3" cy="25" r="1.0" fill="#694222" />
          <circle cx="25" cy="25" r="1.3" fill="#8E603A" />
        </pattern>

        {/* Geotextile */}
        <pattern
          id="pat-geotextile"
          width="16"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          <rect width="16" height="16" fill="#CFD8E3" />
          <path
            d="M0 16 L16 0 M-4 4 L4 -4 M12 20 L20 12"
            stroke="#B4C1D0"
            strokeWidth="1.2"
          />
          <path
            d="M0 0 L16 16"
            stroke="#DFE7F0"
            strokeWidth="0.7"
            opacity="0.65"
          />
        </pattern>

        {/* Stone base */}
        <pattern id="pat-stone" width="26" height="26" patternUnits="userSpaceOnUse">
          <rect width="26" height="26" fill="#8D98A4" />
          <circle cx="5" cy="6" r="3.4" fill="#7A8591" />
          <circle cx="14" cy="5" r="2.7" fill="#A4AEBA" />
          <circle cx="21" cy="12" r="3.2" fill="#747F8B" />
          <circle cx="8" cy="16" r="3.0" fill="#9AA4B0" />
          <circle cx="17" cy="20" r="3.5" fill="#7F8A96" />
          <circle cx="4" cy="23" r="2.2" fill="#B0BAC5" />
          <circle cx="24" cy="23" r="2.4" fill="#6F7A86" />
        </pattern>

        {/* Shock pad / Rubber base mat */}
        <pattern id="pat-shock" width="18" height="18" patternUnits="userSpaceOnUse">
          <rect width="18" height="18" fill="#232B35" />
          <circle cx="4" cy="5" r="0.9" fill="#4B5665" />
          <circle cx="11" cy="3" r="0.8" fill="#11161C" />
          <circle cx="15" cy="10" r="0.9" fill="#5A6676" />
          <circle cx="7" cy="13" r="1.0" fill="#3B4552" />
          <circle cx="13" cy="16" r="0.8" fill="#6A7686" />
        </pattern>

        {/* Asphalt */}
        <pattern
          id="pat-asphalt"
          width="20"
          height="20"
          patternUnits="userSpaceOnUse"
        >
          <rect width="20" height="20" fill="#2F3740" />
          <circle cx="3" cy="4" r="1.0" fill="#4B5561" />
          <circle cx="12" cy="6" r="0.8" fill="#1D2228" />
          <circle cx="17" cy="14" r="1.1" fill="#586370" />
          <circle cx="7" cy="15" r="0.9" fill="#232930" />
          <circle cx="14" cy="18" r="0.8" fill="#434C57" />
        </pattern>

        {/* Concrete */}
        <pattern
          id="pat-concrete"
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <rect width="24" height="24" fill="#C2CAD3" />
          <circle cx="6" cy="7" r="1.0" fill="#AAB4C0" />
          <circle cx="18" cy="5" r="0.8" fill="#D4DCE5" />
          <circle cx="12" cy="17" r="1.1" fill="#A5AFBC" />
          <circle cx="20" cy="20" r="0.9" fill="#B2BCC8" />
        </pattern>

        {/* Turf top */}
        <pattern id="pat-turf" width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill="#299818" />
          <path
            d="M2 12 L3 7 M5 12 L5 6 M9 12 L8 7 M11 12 L11 8"
            stroke="#42BA2C"
            strokeWidth="1.2"
          />
          <path
            d="M0 12 L1 9 M7 12 L7 8"
            stroke="#1C7710"
            strokeWidth="1.0"
          />
        </pattern>

        {/* Turf side fringe */}
        <pattern
          id="pat-turf-side"
          width="8"
          height="18"
          patternUnits="userSpaceOnUse"
        >
          <rect width="8" height="18" fill="#1F7E12" />
          <path
            d="M1 18 L2 2 M4 18 L4 0 M7 18 L6 3"
            stroke="#36AE22"
            strokeWidth="1.1"
          />
          <path
            d="M2 18 L2 5 M6 18 L6 6"
            stroke="#14580B"
            strokeWidth="0.9"
          />
        </pattern>

        {/* Infill speckles */}
        <pattern id="pat-infill" width="14" height="14" patternUnits="userSpaceOnUse">
          <rect width="14" height="14" fill="rgba(41, 152, 24, 0.25)" />
          <circle cx="3" cy="3" r="1.1" fill="#D4BC8B" opacity="0.85" />
          <circle cx="9" cy="5" r="0.9" fill="#1D242C" opacity="0.75" />
          <circle cx="5" cy="10" r="1.0" fill="#C9AF7A" opacity="0.8" />
          <circle cx="12" cy="11" r="0.9" fill="#1B2129" opacity="0.7" />
        </pattern>

        {/* Track red EPDM */}
        <pattern
          id="pat-epdm-red"
          width="16"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          <rect width="16" height="16" fill="#C7422F" />
          <circle cx="3" cy="4" r="0.8" fill="#E36E5C" />
          <circle cx="10" cy="3" r="0.7" fill="#9E2D1E" />
          <circle cx="13" cy="10" r="0.8" fill="#F0B1A6" opacity="0.7" />
          <circle cx="6" cy="12" r="0.9" fill="#A63222" />
          <circle cx="2" cy="14" r="0.6" fill="#E87C6B" />
        </pattern>
      </defs>

      {/* Soft grounded shadow */}
      <polygon
        points={shadowPoly}
        fill="rgba(20, 36, 56, 0.22)"
        filter="url(#stack-shadow)"
      />

      {specs.map((spec, idx) => {
        const { z0, z1 } = elevations[idx];
        const isActive = idx === activeStep;

        if (spec.isLinesOnly) {
          return (
            <g key={spec.id} data-layer={idx} className="will-change-transform">
              {spec.isLinesOnly === "turf" ? (
                <TurfPitchLines z={z1 + 0.5} />
              ) : (
                <RunningTrackLines z={z1 + 0.5} />
              )}
              {/* Highlight edge outline when active */}
              <polygon
                data-outline={idx}
                points={pts([
                  iso(0, 0, z1),
                  iso(SLAB_L, 0, z1),
                  iso(SLAB_L, SLAB_W, z1),
                  iso(0, SLAB_W, z1),
                ])}
                fill="none"
                stroke="#FFCC0D"
                strokeWidth="3"
                strokeLinejoin="round"
                style={{ opacity: isActive ? 1 : 0 }}
              />
            </g>
          );
        }

        const topPts = pts([
          iso(0, 0, z1),
          iso(SLAB_L, 0, z1),
          iso(SLAB_L, SLAB_W, z1),
          iso(0, SLAB_W, z1),
        ]);
        const leftPts = pts([
          iso(0, 0, z1),
          iso(SLAB_L, 0, z1),
          iso(SLAB_L, 0, z0),
          iso(0, 0, z0),
        ]);
        const rightPts = pts([
          iso(0, 0, z1),
          iso(0, SLAB_W, z1),
          iso(0, SLAB_W, z0),
          iso(0, 0, z0),
        ]);
        const frontOutlinePts = pts([
          iso(SLAB_L, 0, z1),
          iso(SLAB_L, 0, z0),
          iso(0, 0, z0),
          iso(0, SLAB_W, z0),
          iso(0, SLAB_W, z1),
          iso(0, 0, z1),
        ]);

        return (
          <g key={spec.id} data-layer={idx} className="will-change-transform">
            {/* Top face */}
            <polygon points={topPts} fill={spec.topFill} />
            {spec.isCourtTop ? <AcrylicCourtTop z={z1} /> : null}

            {/* Front-left face */}
            <polygon points={leftPts} fill={spec.leftFill} />
            <polygon points={leftPts} fill="rgba(10, 22, 38, 0.1)" />

            {/* Front-right face */}
            <polygon points={rightPts} fill={spec.rightFill} />
            <polygon points={rightPts} fill="rgba(10, 22, 38, 0.22)" />

            {/* Turf top-edge crisp grass highlight */}
            {spec.isTurfCarpet ? (
              <line
                x1={iso(0, 0, z1)[0]}
                y1={iso(0, 0, z1)[1]}
                x2={iso(SLAB_L, 0, z1)[0]}
                y2={iso(SLAB_L, 0, z1)[1]}
                stroke="#53CE3A"
                strokeWidth="1.4"
                opacity="0.7"
              />
            ) : null}

            {/* Subtle white seam lines along front edges */}
            <polyline
              points={pts([iso(SLAB_L, 0, z1), iso(0, 0, z1), iso(0, SLAB_W, z1)])}
              fill="none"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="0.9"
            />

            {/* Drainage pipes on front-left face */}
            {spec.pipes ? <DrainPipes z0={z0} z1={z1} /> : null}

            {/* Active layer Sun Yellow outline */}
            <polyline
              data-outline={idx}
              points={frontOutlinePts}
              fill="none"
              stroke="#FFCC0D"
              strokeWidth="3"
              strokeLinejoin="round"
              style={{ opacity: isActive ? 1 : 0 }}
            />
          </g>
        );
      })}
    </svg>
  );
}
