import { photoCreditsCopy, stockPhotoBase } from "@/content/photo-credits";
import { cn } from "@/lib/utils";

type StockPhotoTagProps = {
  src: string;
  className?: string;
};

/** Marks a stock photo. Renders nothing once a real GoPlay photo is used. */
export function StockPhotoTag({ src, className }: StockPhotoTagProps) {
  if (!src.startsWith(stockPhotoBase)) return null;

  return (
    <span
      className={cn(
        "pointer-events-none absolute right-3 bottom-3 z-10 rounded-full bg-goplay-ink/75 px-2.5 py-1 text-[11px] leading-none font-medium text-white",
        className,
      )}
    >
      {photoCreditsCopy.tag}
    </span>
  );
}
