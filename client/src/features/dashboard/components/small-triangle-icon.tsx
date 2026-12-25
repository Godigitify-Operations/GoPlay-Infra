import { cn } from "@/lib/utils";

interface SmallTriangleIconProps {
  open?: boolean;
  className?: string;
}

export function SmallTriangleIcon({
  open = false,
  className,
}: SmallTriangleIconProps) {
  return (
    <svg
      viewBox="0 0 10 6"
      aria-hidden="true"
      className={cn(
        "size-2 shrink-0 fill-current text-muted-foreground transition-transform duration-150",
        open && "rotate-180",
        className,
      )}
    >
      <path d="M0.6 0.6H9.4L5 5.4L0.6 0.6Z" />
    </svg>
  );
}
