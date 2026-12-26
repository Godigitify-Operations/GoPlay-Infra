"use client";

type LineMarkerProps = {
  className?: string;
};

/**
 * Small sports line-marking machine SVG (46 x 40).
 * Reused across the About page along the continuous white paint-line thread.
 */
export function LineMarker({ className }: LineMarkerProps) {
  return (
    <svg
      viewBox="0 0 46 40"
      width={46}
      height={40}
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Slanted push handle */}
      <path
        d="M27 16 L39 5"
        stroke="#0B1626"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M36 4 H42"
        stroke="#0B1626"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Front nozzle / guide arm */}
      <path
        d="M9 28 L5 33"
        stroke="#0B1626"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* White paint box tank */}
      <rect
        x="7"
        y="17"
        width="10"
        height="11"
        rx="2"
        fill="#FFFFFF"
        stroke="#0B1626"
        strokeWidth="2"
      />

      {/* Ink main body */}
      <rect x="14" y="13" width="17" height="16" rx="4" fill="#0B1626" />
      {/* Top cap highlight */}
      <rect x="17" y="16" width="11" height="3" rx="1.5" fill="#2A3E57" />

      {/* Sun Yellow front & rear wheels */}
      <circle
        cx="13"
        cy="31"
        r="6"
        fill="#FFCC0D"
        stroke="#0B1626"
        strokeWidth="2.2"
      />
      <circle cx="13" cy="31" r="2" fill="#0B1626" />

      <circle
        cx="29"
        cy="31"
        r="6.5"
        fill="#FFCC0D"
        stroke="#0B1626"
        strokeWidth="2.2"
      />
      <circle cx="29" cy="31" r="2.2" fill="#0B1626" />
    </svg>
  );
}
