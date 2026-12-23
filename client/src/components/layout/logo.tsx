import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";

import type { PublicMedia } from "@/lib/api/public";

import bundled from "../../../public/brand/goplay-logo.png";

/**
 * The GoPlay logo, used as supplied (never redrawn or recoloured). It comes from
 * Admin > Settings (uploaded to brand/); the copy shipped with the code is the fallback.
 * Brand guide: at least 120px wide on the website. `onDark` puts it on a white tile
 * (used when there is no dark-background version).
 */
export function LogoImage({
  media,
  width = 120,
  onDark = false,
  preload = false,
  className,
  sizeClassName,
}: {
  media?: PublicMedia | null;
  width?: number;
  onDark?: boolean;
  preload?: boolean;
  className?: string;
  /** Responsive size, e.g. "h-11 lg:h-14"; replaces `width` for the display size. */
  sizeClassName?: string;
}) {
  const ratio =
    media?.width && media.height ? media.height / media.width : bundled.height / bundled.width;
  const image = media ? (
    // Logos are small and may be SVG: served as uploaded.
    <Image
      src={media.url}
      alt="GoPlay Infra"
      width={width}
      height={Math.round(width * ratio)}
      unoptimized
      preload={preload}
      className={cn("max-w-none", sizeClassName ? `w-auto ${sizeClassName}` : "h-auto")}
      style={sizeClassName ? undefined : { width }}
    />
  ) : (
    <Image
      src={bundled}
      alt="GoPlay Infra"
      width={width}
      sizes={`${width}px`}
      preload={preload}
      className={cn("max-w-none", sizeClassName ? `w-auto ${sizeClassName}` : "h-auto")}
      style={sizeClassName ? undefined : { width }}
    />
  );
  return (
    <span className={cn("inline-block", onDark && "rounded-xl bg-white p-2", className)}>
      {image}
    </span>
  );
}

export function Logo({
  className,
  ...props
}: {
  media?: PublicMedia | null;
  width?: number;
  onDark?: boolean;
  preload?: boolean;
  className?: string;
  sizeClassName?: string;
}) {
  return (
    <Link href="/" aria-label="GoPlay Infra home" className={cn("inline-flex shrink-0", className)}>
      <LogoImage {...props} />
    </Link>
  );
}
