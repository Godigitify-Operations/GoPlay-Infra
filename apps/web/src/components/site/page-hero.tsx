import type { ReactNode } from "react";

import { Breadcrumbs, type Crumb } from "@/components/site/breadcrumbs";
import { Container } from "@/components/site/section";

/** Top band of inner pages: breadcrumbs, title, short intro, optional actions. */
export function PageHero({
  crumbs,
  eyebrow,
  title,
  intro,
  children,
}: {
  crumbs: Crumb[];
  eyebrow?: string;
  title: string;
  intro?: string | null;
  children?: ReactNode;
}) {
  return (
    <div className="border-b border-line bg-paper py-10 sm:py-14">
      <Container>
        <Breadcrumbs items={crumbs} />
        {eyebrow && (
          <p className="mb-2 text-xs font-semibold tracking-widest text-brand-green uppercase">
            {eyebrow}
          </p>
        )}
        <h1 className="max-w-4xl text-3xl font-bold tracking-tight text-ink sm:text-5xl">
          {title}
        </h1>
        {intro && <p className="mt-4 max-w-3xl text-lg text-slate-brand">{intro}</p>}
        {children && <div className="mt-6 flex flex-wrap gap-3">{children}</div>}
      </Container>
    </div>
  );
}

export function PageHeroSkeleton() {
  return (
    <div className="border-b border-line bg-paper py-10 sm:py-14" aria-busy>
      <Container>
        <div className="mb-6 h-4 w-40 animate-pulse rounded bg-line" />
        <div className="h-10 w-2/3 animate-pulse rounded bg-line" />
        <div className="mt-4 h-5 w-1/2 animate-pulse rounded bg-line" />
      </Container>
    </div>
  );
}
