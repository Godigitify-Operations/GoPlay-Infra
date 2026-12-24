import { Badge } from "@/components/ui/badge";
import { statusToneClasses, type StatusTone } from "@/config/admin";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  label: string;
  tone: StatusTone;
  className?: string;
}

export function StatusBadge({ label, tone, className }: StatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "font-medium whitespace-nowrap",
        statusToneClasses[tone],
        className,
      )}
    >
      {label}
    </Badge>
  );
}
