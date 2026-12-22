import Link from "next/link";

/** Text wordmark in brand colours. TODO(content): swap for the logo SVG from the brand kit. */
export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="GoPlay Infra home"
      className="inline-flex items-baseline gap-1 text-2xl font-extrabold tracking-tight"
    >
      <span className="text-brand-red">go</span>
      <span className="-ml-1 text-brand-green">PLAY</span>
      <span className={inverted ? "text-sm font-bold text-white" : "text-sm font-bold text-ink"}>
        INFRA
      </span>
    </Link>
  );
}
