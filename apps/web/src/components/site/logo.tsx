import { cn } from "@goplay/ui/lib/utils";
import Image from "next/image";
import Link from "next/link";

import logo from "../../../public/brand/goplay-logo.png";

/**
 * The GoPlay logo, used as supplied (never redrawn or recoloured).
 * Brand guide: at least 120px wide on the website.
 * On dark backgrounds it sits on a white tile until a dark-background version is supplied.
 */
export function LogoImage({
  width = 120,
  onDark = false,
  preload = false,
  className,
}: {
  width?: number;
  onDark?: boolean;
  preload?: boolean;
  className?: string;
}) {
  const image = (
    <Image
      src={logo}
      alt="GoPlay Infra"
      width={width}
      sizes={`${width}px`}
      preload={preload}
      className="h-auto max-w-none"
      style={{ width }}
    />
  );
  return onDark ? (
    <span className={cn("inline-block rounded-xl bg-white p-2", className)}>{image}</span>
  ) : (
    <span className={cn("inline-block", className)}>{image}</span>
  );
}

export function Logo({
  width,
  onDark,
  preload,
  className,
}: {
  width?: number;
  onDark?: boolean;
  preload?: boolean;
  className?: string;
}) {
  return (
    <Link href="/" aria-label="GoPlay Infra home" className={cn("inline-flex shrink-0", className)}>
      <LogoImage width={width} onDark={onDark} preload={preload} />
    </Link>
  );
}
