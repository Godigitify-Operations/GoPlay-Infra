import { useId } from "react";

import { cn } from "@/lib/utils";

interface HatchedRingAccentProps {
  className?: string;
}

export function HatchedRingAccent({ className }: HatchedRingAccentProps) {
  const patternId = useId();

  return (
    <svg
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute -right-6 -top-6 size-28 opacity-20",
        className,
      )}
      viewBox="0 0 120 120"
      fill="none"
    >
      <defs>
        <pattern
          id={patternId}
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="8"
            stroke="currentColor"
            strokeWidth="2.5"
          />
        </pattern>
      </defs>
      <circle
        cx="60"
        cy="60"
        r="46"
        stroke={`url(#${patternId})`}
        strokeWidth="22"
      />
    </svg>
  );
}
