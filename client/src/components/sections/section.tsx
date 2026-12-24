import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type SectionProps = {
  id?: string;
  title?: string;
  text?: string;
  action?: ReactNode;
  muted?: boolean;
  className?: string;
  children?: ReactNode;
};

export function Section({
  id,
  title,
  text,
  action,
  muted,
  className,
  children,
}: SectionProps) {
  return (
    <section
      id={id}
      className={cn("scroll-mt-20 px-5 py-12 md:py-16", muted && "bg-muted")}
    >
      <div className={cn("mx-auto flex max-w-6xl flex-col gap-8", className)}>
        {(title || action) && (
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex max-w-2xl flex-col gap-2">
              {title && (
                <h2 className="text-2xl font-semibold tracking-tight text-balance md:text-4xl">
                  {title}
                </h2>
              )}
              {text && (
                <p className="text-lg text-muted-foreground">{text}</p>
              )}
            </div>
            {action}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
