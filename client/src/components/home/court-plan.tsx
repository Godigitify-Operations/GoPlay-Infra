"use client";

import type { SportPlanKind } from "@/content/home";

type CourtPlanProps = {
  kind: SportPlanKind;
};

export function CourtPlan({ kind }: CourtPlanProps) {
  const s = {
    fill: "none",
    stroke: "#FFFFFF",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    pathLength: 1,
  };

  return (
    <svg
      viewBox="0 0 300 180"
      className="h-auto w-full"
      aria-hidden="true"
    >
      {kind === "football" && (
        <>
          <rect x="14" y="14" width="272" height="152" rx="3" {...s} />
          <path d="M150 14 V166" {...s} />
          <circle cx="150" cy="90" r="26" {...s} />
          <rect x="14" y="48" width="44" height="84" {...s} />
          <rect x="14" y="68" width="18" height="44" {...s} />
          <rect x="242" y="48" width="44" height="84" {...s} />
          <rect x="268" y="68" width="18" height="44" {...s} />
          <path d="M6 74 H14 V106 H6" {...s} />
          <path d="M294 74 H286 V106 H294" {...s} />
        </>
      )}

      {kind === "cricket" && (
        <>
          <rect x="14" y="14" width="272" height="152" rx="12" {...s} />
          <rect x="28" y="28" width="244" height="124" rx="8" strokeDasharray="4 4" {...s} />
          <rect x="92" y="72" width="116" height="36" rx="2" {...s} />
          <path d="M112 72 V108 M188 72 V108" {...s} />
          <path d="M110 82 H114 M110 90 H114 M110 98 H114" {...s} />
          <path d="M186 82 H190 M186 90 H190 M186 98 H190" {...s} />
        </>
      )}

      {kind === "basketball" && (
        <>
          <rect x="14" y="14" width="272" height="152" rx="3" {...s} />
          <path d="M150 14 V166" {...s} />
          <circle cx="150" cy="90" r="24" {...s} />
          <rect x="14" y="64" width="52" height="52" {...s} />
          <circle cx="66" cy="90" r="18" {...s} />
          <path d="M14 34 H46 A58 58 0 0 1 46 146 H14" {...s} />
          <rect x="234" y="64" width="52" height="52" {...s} />
          <circle cx="234" cy="90" r="18" {...s} />
          <path d="M286 34 H254 A58 58 0 0 0 254 146 H286" {...s} />
        </>
      )}

      {kind === "tennis" && (
        <>
          <rect x="14" y="18" width="272" height="144" rx="2" {...s} />
          <path d="M14 36 H286 M14 144 H286" {...s} />
          <path d="M76 36 V144 M224 36 V144" {...s} />
          <path d="M76 90 H224" {...s} />
          <path d="M150 10 V170" strokeDasharray="3 3" {...s} />
        </>
      )}

      {kind === "multi" && (
        <>
          <rect x="14" y="14" width="272" height="152" rx="4" {...s} />
          <path d="M150 14 V166" {...s} />
          <circle cx="150" cy="90" r="24" {...s} />
          <rect x="14" y="54" width="46" height="72" {...s} />
          <rect x="240" y="54" width="46" height="72" {...s} />
          <path d="M14 36 H40 A54 54 0 0 1 40 144 H14" strokeDasharray="4 4" {...s} />
          <path d="M286 36 H260 A54 54 0 0 0 260 144 H286" strokeDasharray="4 4" {...s} />
        </>
      )}

      {kind === "track" && (
        <>
          <rect x="14" y="14" width="272" height="152" rx="76" {...s} />
          <rect x="30" y="30" width="240" height="120" rx="60" {...s} />
          <rect x="46" y="46" width="208" height="88" rx="44" {...s} />
          <path d="M150 14 V46" {...s} strokeWidth={2.5} />
        </>
      )}

      {kind === "playground" && (
        <>
          <rect x="14" y="14" width="272" height="152" rx="22" {...s} />
          <circle cx="88" cy="84" r="34" {...s} />
          <rect x="150" y="34" width="110" height="58" rx="14" {...s} />
          <rect x="150" y="108" width="90" height="36" rx="12" {...s} />
          <path d="M28 128 C70 156 118 118 150 124" strokeDasharray="4 4" {...s} />
        </>
      )}

      {kind === "gym" && (
        <>
          <rect x="14" y="14" width="272" height="152" rx="18" {...s} />
          <rect x="36" y="36" width="58" height="46" rx="10" {...s} />
          <rect x="121" y="36" width="58" height="46" rx="10" {...s} />
          <rect x="206" y="36" width="58" height="46" rx="10" {...s} />
          <rect x="36" y="98" width="58" height="46" rx="10" {...s} />
          <rect x="121" y="98" width="58" height="46" rx="10" {...s} />
          <rect x="206" y="98" width="58" height="46" rx="10" {...s} />
        </>
      )}
    </svg>
  );
}
