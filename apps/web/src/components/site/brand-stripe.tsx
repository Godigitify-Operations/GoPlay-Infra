import { cn } from "@goplay/ui/lib/utils";

/** The brand guide's four-colour stripe: blue, green, yellow, red. */
export function BrandStripe({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("flex h-1", className)}>
      <span className="flex-1 bg-brand-blue" />
      <span className="flex-1 bg-brand-green" />
      <span className="flex-1 bg-brand-yellow" />
      <span className="flex-1 bg-brand-red" />
    </div>
  );
}
