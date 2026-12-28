"use client";

type KitPlaceholderProps = {
  word: string;
  number: number;
  className?: string;
};

/**
 * GoPlay match-day kit SVG shown on leader cards until real portraits are supplied.
 * Decorative (`aria-hidden="true"`): the card's accessible label carries name & role.
 */
export function KitPlaceholder({
  word,
  number,
  className,
}: KitPlaceholderProps) {
  return (
    <svg
      viewBox="0 0 180 180"
      aria-hidden="true"
      fill="none"
      className={className}
    >
      {/* Jersey shadow */}
      <ellipse cx="90" cy="166" rx="44" ry="6" fill="rgba(0,0,0,0.28)" />

      {/* Left & right sleeves */}
      <path
        d="M52 34 L22 58 L36 86 L56 72 Z"
        fill="#0A2B8A"
        stroke="#081E61"
        strokeWidth="1.5"
      />
      <path
        d="M128 34 L158 58 L144 86 L124 72 Z"
        fill="#0A2B8A"
        stroke="#081E61"
        strokeWidth="1.5"
      />

      {/* Yellow sleeve trim */}
      <path d="M22 58 L36 86" stroke="#FFCC0D" strokeWidth="4" strokeLinecap="round" />
      <path d="M158 58 L144 86" stroke="#FFCC0D" strokeWidth="4" strokeLinecap="round" />

      {/* Main shirt torso */}
      <path
        d="M52 32 C62 42 74 46 90 46 C106 46 118 42 128 32 L126 154 H54 Z"
        fill="#0033B8"
        stroke="#0B2270"
        strokeWidth="1.5"
      />

      {/* Subtle centre sheen */}
      <path
        d="M66 44 L90 46 L114 44 L108 154 H72 Z"
        fill="rgba(255,255,255,0.06)"
      />

      {/* Yellow neck collar */}
      <path
        d="M62 32 C70 43 80 48 90 48 C100 48 110 43 118 32"
        stroke="#FFCC0D"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />

      {/* Turf Green bottom hem stripe */}
      <rect x="54" y="146" width="72" height="5" fill="#1B9800" />
      <rect x="54" y="151" width="72" height="3" fill="#FFCC0D" opacity="0.85" />

      {/* Role word */}
      <text
        x="90"
        y="76"
        textAnchor="middle"
        fill="rgba(255,255,255,0.88)"
        fontSize={word.length > 7 ? "11.5" : "13"}
        fontWeight="700"
        letterSpacing="0.14em"
        fontFamily="var(--font-sans), sans-serif"
      >
        {word}
      </text>

      {/* Large shirt number */}
      <text
        x="90"
        y="128"
        textAnchor="middle"
        fill="rgba(255,255,255,0.92)"
        fontSize="56"
        fontWeight="800"
        fontFamily="var(--font-sans), sans-serif"
      >
        {number}
      </text>
    </svg>
  );
}
