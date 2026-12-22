import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Suspense } from "react";

import { BrandStripe } from "@/components/layout/brand-stripe";
import { Logo } from "@/components/layout/logo";
import { MegaMenu } from "@/components/layout/mega-menu";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SiteLogo } from "@/components/layout/site-logo";
import { Container } from "@/components/layout/section";
import { getMenu } from "@/lib/api/public";
import { NAV } from "@/lib/site";

const link = "rounded-md px-3 py-2 text-[15px] font-medium text-slate-brand hover:text-brand-blue";

async function MenuSlot({ mobile }: { mobile?: boolean }) {
  const menu = await getMenu().catch(() => null);
  if (mobile) return <MobileNav menu={menu} />;
  return menu ? (
    <MegaMenu menu={menu} />
  ) : (
    <Link href="/products" className={link}>
      Products &amp; Services
    </Link>
  );
}

// TODO(step 5): cart icon with item count, next to "Get a quote".
export function SiteHeader() {
  return (
    // Solid white: a backdrop-filter here would make the fixed mobile panel size itself to the header.
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <BrandStripe />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-white focus:p-2"
      >
        Skip to content
      </a>
      <Container className="relative flex h-26 items-center justify-between gap-4">
        <Suspense fallback={<Logo preload />}>
          <SiteLogo preload />
        </Suspense>
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          <Link href={NAV[0].href} className={link}>
            {NAV[0].label}
          </Link>
          <Suspense
            fallback={
              <Link href="/products" className={link}>
                Products &amp; Services
              </Link>
            }
          >
            <MenuSlot />
          </Suspense>
          {NAV.slice(1).map((item) => (
            <Link key={item.href} href={item.href} className={link}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Button asChild size="lg" className="hidden sm:inline-flex">
            <Link href="/quote">Get a quote</Link>
          </Button>
          <Suspense fallback={<div className="size-9 lg:hidden" />}>
            <MenuSlot mobile />
          </Suspense>
        </div>
      </Container>
    </header>
  );
}
