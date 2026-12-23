import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("mx-auto w-full max-w-[87rem] px-4 sm:px-6 lg:px-8", className)}>
      {children}
    </div>
  );
}

export function Section({
  tone = "white",
  className,
  children,
  id,
}: {
  tone?: "white" | "paper" | "blue";
  className?: string;
  children: ReactNode;
  id?: string;
}) {
  const tones = { white: "bg-white", paper: "bg-paper", blue: "bg-brand-blue text-white" };
  return (
    <section id={id} className={cn("py-16 sm:py-20", tones[tone], className)}>
      <Container>{children}</Container>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  link,
  inverted = false,
  as: Heading = "h2",
}: {
  eyebrow?: string;
  title: string;
  intro?: string | null;
  link?: { href: string; label: string };
  inverted?: boolean;
  as?: "h1" | "h2";
}) {
  return (
    <div
      data-reveal="up"
      className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
    >
      <div className="max-w-3xl">
        {eyebrow && <Eyebrow inverted={inverted}>{eyebrow}</Eyebrow>}
        <Heading
          className={cn(
            "text-3xl font-semibold tracking-tight sm:text-4xl lg:text-h2",
            inverted ? "text-white" : "text-ink",
          )}
        >
          {title}
        </Heading>
        {intro && (
          <p className={cn("mt-3 text-lg", inverted ? "text-white/80" : "text-slate-brand")}>
            {intro}
          </p>
        )}
      </div>
      {link && (
        <ArrowLink href={link.href} inverted={inverted}>
          {link.label}
        </ArrowLink>
      )}
    </div>
  );
}

/**
 * Small label above a heading. Blue on light backgrounds, yellow on blue
 * (brand guide: green is for large text only, yellow is never text on white).
 */
export function Eyebrow({
  children,
  inverted = false,
  className,
}: {
  children: ReactNode;
  inverted?: boolean;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "mb-3 text-xs font-bold tracking-widest uppercase",
        inverted ? "text-brand-yellow" : "text-brand-blue",
        className,
      )}
    >
      {children}
    </p>
  );
}

export function ArrowLink({
  href,
  children,
  inverted = false,
}: {
  href: string;
  children: ReactNode;
  inverted?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex shrink-0 items-center gap-2 text-sm font-semibold",
        inverted ? "text-white" : "text-brand-blue",
      )}
    >
      {children}
      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}
