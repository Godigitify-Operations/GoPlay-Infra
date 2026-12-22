import { cn } from "@goplay/ui/lib/utils";
import type { LucideIcon } from "lucide-react";

const TONES = {
  blue: "bg-brand-blue text-white",
  green: "bg-brand-green text-white",
  red: "bg-brand-red text-white",
  yellow: "bg-brand-yellow text-ink",
  soft: "bg-brand-blue/10 text-brand-blue",
} as const;

/** Brand guide icon style: a 2px rounded line icon on a brand-colour tile. */
export function IconTile({
  icon: Icon,
  tone = "blue",
  size = "md",
  className,
}: {
  icon: LucideIcon;
  tone?: keyof typeof TONES;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizes = { sm: "size-9 rounded-lg", md: "size-12 rounded-xl", lg: "size-16 rounded-2xl" };
  const icons = { sm: "size-5", md: "size-6", lg: "size-8" };
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        sizes[size],
        TONES[tone],
        className,
      )}
    >
      <Icon className={icons[size]} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </span>
  );
}
