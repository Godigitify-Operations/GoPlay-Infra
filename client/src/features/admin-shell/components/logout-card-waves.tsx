import { useId } from "react";

export function LogoutCardWaves() {
  const idPrefix = useId();
  const ribbonAId = `${idPrefix}-ribbon-a`;
  const ribbonBId = `${idPrefix}-ribbon-b`;
  const orbGlowId = `${idPrefix}-orb-glow`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 200"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 size-full group-data-[collapsible=icon]:hidden"
      fill="none"
    >
      <defs>
        <linearGradient id={ribbonAId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--chart-4)" stopOpacity="0.55" />
          <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0.22" />
        </linearGradient>
        <linearGradient id={ribbonBId} x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--chart-2)" stopOpacity="0.5" />
          <stop offset="100%" stopColor="var(--sidebar)" stopOpacity="0.18" />
        </linearGradient>
        <radialGradient id={orbGlowId} cx="85%" cy="18%" r="48%">
          <stop offset="0%" stopColor="var(--chart-1)" stopOpacity="0.24" />
          <stop offset="100%" stopColor="var(--card)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="240" height="200" fill={`url(#${orbGlowId})`} />

      <path
        d="M-20 140 C 35 72, 110 56, 158 106 C 194 144, 224 114, 260 76 L 260 215 L -20 215 Z"
        fill={`url(#${ribbonAId})`}
      />
      <path
        d="M-20 162 C 45 104, 118 90, 166 132 C 202 162, 228 142, 260 112 L 260 215 L -20 215 Z"
        fill={`url(#${ribbonBId})`}
      />
      <path
        d="M-20 140 C 35 72, 110 56, 158 106 C 194 144, 224 114, 260 76"
        stroke="var(--card)"
        strokeOpacity="0.7"
        strokeWidth="1.25"
      />
      <path
        d="M-20 162 C 45 104, 118 90, 166 132 C 202 162, 228 142, 260 112"
        stroke="var(--primary)"
        strokeOpacity="0.22"
        strokeWidth="1"
      />
      <circle
        cx="206"
        cy="34"
        r="24"
        stroke="var(--chart-1)"
        strokeOpacity="0.16"
        strokeWidth="1"
      />
      <circle cx="206" cy="34" r="14" fill="var(--accent)" fillOpacity="0.65" />
    </svg>
  );
}
