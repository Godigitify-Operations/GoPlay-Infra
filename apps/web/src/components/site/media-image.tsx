import { cn } from "@goplay/ui/lib/utils";
import { ImageIcon } from "lucide-react";
import Image from "next/image";

import type { PublicMedia } from "@/lib/public-api";

/** A media-library image, or a neutral placeholder block when there is none yet. */
export function MediaImage({
  media,
  alt,
  className,
  sizes = "(min-width: 1024px) 33vw, 100vw",
  priority = false,
}: {
  media: PublicMedia | null | undefined;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  return (
    <div className={cn("relative overflow-hidden rounded-xl bg-paper", className)}>
      {media && media.type === "image" ? (
        <Image
          src={media.url}
          alt={media.alt ?? alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      ) : (
        <div className="flex size-full items-center justify-center text-line" aria-hidden>
          <ImageIcon className="size-10" />
        </div>
      )}
    </div>
  );
}
