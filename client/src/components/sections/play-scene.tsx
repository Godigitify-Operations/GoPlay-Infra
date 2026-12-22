/**
 * Playground illustration in brand colours: the home hero background until a photo is
 * set in Admin > Settings, and on devices that don't show the 3D scene. Decorative.
 */
export function PlayScene({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden
      className={className}
    >
      <circle cx="620" cy="130" r="54" className="fill-brand-yellow" />
      <circle cx="620" cy="130" r="86" className="fill-brand-yellow/15" />
      <path
        d="M0 440 Q140 330 300 420 T600 400 T800 430 V600 H0Z"
        className="fill-brand-green/30"
      />
      <path d="M0 490 Q200 430 420 480 T800 470 V600 H0Z" className="fill-brand-green/50" />
      <rect y="520" width="800" height="80" className="fill-brand-green" />
      <path d="M0 545H800M400 545V600" strokeWidth="4" className="fill-none stroke-white/50" />

      {/* Small tower with a dome roof */}
      <g strokeWidth="12" strokeLinecap="round" className="stroke-white">
        <path d="M150 270V520M230 270V520" />
      </g>
      <path d="M128 272 Q190 160 252 272Z" className="fill-brand-green" />
      <circle cx="190" cy="208" r="9" className="fill-brand-yellow" />
      <rect x="140" y="376" width="100" height="14" rx="7" className="fill-brand-red" />
      <path
        d="M150 520L112 390M128 446H146M118 412H150M138 482H150"
        strokeWidth="8"
        strokeLinecap="round"
        className="stroke-brand-yellow"
      />

      {/* Rope bridge */}
      <path
        d="M236 382 Q275 412 314 372"
        strokeWidth="12"
        className="fill-none stroke-brand-yellow"
      />
      <path
        d="M236 340 Q275 368 314 328M255 352V394M275 356V398M295 346V390"
        strokeWidth="5"
        className="fill-none stroke-white/80"
      />

      {/* Main tower and slide */}
      <g strokeWidth="14" strokeLinecap="round" className="stroke-white">
        <path d="M320 220V520M430 220V520" />
      </g>
      <path d="M292 224L375 116L458 224Z" className="fill-brand-red" />
      <path d="M375 116V84" strokeWidth="6" className="stroke-white" />
      <path d="M378 84L416 96L378 108Z" className="fill-brand-yellow" />
      <rect x="308" y="362" width="134" height="16" rx="8" className="fill-white" />
      <path
        d="M330 318H420M345 318V362M375 318V362M405 318V362"
        strokeWidth="7"
        className="stroke-brand-yellow"
      />
      <path
        d="M436 366 C500 372 500 500 590 512"
        strokeWidth="38"
        strokeLinecap="round"
        className="fill-none stroke-brand-yellow"
      />
      <path
        d="M436 366 C500 372 500 500 590 512"
        strokeWidth="18"
        strokeLinecap="round"
        className="fill-none stroke-white/45"
      />

      {/* Swing */}
      <g strokeWidth="11" strokeLinecap="round" className="fill-none stroke-brand-red">
        <path d="M618 520L640 316L662 520M746 520L768 316L790 520M634 316H774" />
      </g>
      <path
        d="M676 318L664 452M704 318L692 452M720 318L728 440M748 318L756 440"
        strokeWidth="4"
        className="stroke-white/80"
      />
      <path
        d="M656 454H700M720 442H764"
        strokeWidth="11"
        strokeLinecap="round"
        className="stroke-brand-yellow"
      />

      <circle cx="60" cy="502" r="20" className="fill-brand-red" />
      <path d="M42 494Q60 508 78 494" strokeWidth="4" className="fill-none stroke-white" />
    </svg>
  );
}

/** Multi-sport court seen from above, for the menu card until the category has a photo. */
export function CourtScene({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 520"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      className={className}
    >
      <rect width="280" height="520" className="fill-brand-green" />
      <g transform="rotate(-14 140 200)">
        <rect x="-10" y="-60" width="300" height="430" className="fill-brand-blue" />
        <rect x="80" y="-60" width="120" height="150" className="fill-brand-red" />
        <rect x="80" y="250" width="120" height="120" className="fill-brand-yellow" />
        <g strokeWidth="4" className="fill-none stroke-white">
          <rect x="10" y="-46" width="260" height="402" />
          <path d="M10 156H270M80 90H200M80 250H200" />
          <circle cx="140" cy="156" r="42" />
          <path d="M80 90A60 60 0 0 0 200 90M80 250A60 60 0 0 1 200 250" />
        </g>
      </g>
      <circle cx="196" cy="196" r="17" className="fill-brand-yellow" />
      <path d="M180 190Q196 204 212 190" strokeWidth="3" className="fill-none stroke-ink" />
    </svg>
  );
}
