import { Mail, Phone, Truck, User } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { HeaderActions } from "@/components/layout/header-actions";
import { Logo } from "@/components/layout/logo";
import { MegaMenu } from "@/components/layout/mega-menu";
import { Container } from "@/components/layout/section";
import { SiteLogo } from "@/components/layout/site-logo";
import { getCategories, getMenu, getSite } from "@/lib/api/public";
import { contactLinks, NAV, quoteHref, SITE } from "@/lib/site";

const link =
  "rounded-lg px-2.5 py-2 text-[15px] font-medium whitespace-nowrap text-ink transition-colors hover:text-brand-blue focus-visible:outline-2 focus-visible:outline-brand-blue xl:px-3.5";
const logoSize = "h-11 lg:h-14";

/** Phone and email from Admin > Settings; nothing until they are filled in. */
async function ContactDetails() {
  const { phone, email } = contactLinks(await getSite().catch(() => null));
  return (
    <>
      {phone && (
        <a href={phone.href} className="inline-flex items-center gap-2 hover:underline">
          <Phone className="size-3.5" aria-hidden />
          {phone.text}
        </a>
      )}
      {email && (
        <a href={email.href} className="inline-flex items-center gap-2 hover:underline">
          <Mail className="size-3.5" aria-hidden />
          {email.text}
        </a>
      )}
    </>
  );
}

async function TopBarLeft() {
  const site = await getSite().catch(() => null);
  if (!site?.phone && !site?.email) return <span className="truncate">{SITE.tagline}</span>;
  return <ContactDetails />;
}

async function FreeVisit() {
  const site = await getSite().catch(() => null);
  if (!site?.free_site_visit_cities) return null;
  return (
    <span className="hidden max-w-80 items-center gap-2 border-r border-white/20 pr-6 xl:inline-flex">
      <Truck className="size-3.5 shrink-0" aria-hidden />
      <span className="truncate">Free site visit: {site.free_site_visit_cities}</span>
    </span>
  );
}

/** Desktop only: on phones these links are in the menu. */
function TopBar() {
  return (
    <div className="hidden bg-ink text-[13px] text-white/85 lg:block">
      <Container className="flex h-10 items-center justify-between gap-8">
        <div className="flex min-w-0 items-center gap-7">
          <Suspense fallback={null}>
            <TopBarLeft />
          </Suspense>
        </div>
        <div className="flex shrink-0 items-center gap-6">
          <Suspense fallback={null}>
            <FreeVisit />
          </Suspense>
          <Link href={quoteHref({ interest: "Bulk or team order" })} className="hover:text-white">
            Bulk and team orders
          </Link>
          <Link href="/track-order" className="hover:text-white">
            Track order
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 font-semibold text-white hover:underline"
          >
            <User className="size-3.5" aria-hidden />
            Log in
          </Link>
        </div>
      </Container>
    </div>
  );
}

const productsLink = (
  <Link href="/products" className={link}>
    Products &amp; Services
  </Link>
);

async function MegaMenuSlot() {
  const [menu, categories] = await Promise.all([
    getMenu().catch(() => null),
    getCategories().catch(() => []),
  ]);
  if (!menu) return productsLink;
  // The menu card shows the Multi Sports category and its photo from Admin.
  const courts = categories.flatMap((g) => g.items).find((c) => c.slug === "multi-sports");
  return <MegaMenu menu={menu} courts={courts ? { image: courts.image } : null} />;
}

async function ActionsSlot() {
  const menu = await getMenu().catch(() => null);
  return <HeaderActions menu={menu} phone={<ContactDetails />} />;
}

export function SiteHeader() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-60 focus:rounded focus:bg-white focus:p-2"
      >
        Skip to content
      </a>
      <TopBar />
      {/* No backdrop-filter or transform here: the fixed mobile panel would size itself to the header. */}
      <header className="sticky top-0 z-50 border-b border-line bg-white">
        <Container className="flex h-16 items-center gap-3 lg:h-20 lg:gap-4 xl:gap-8">
          <Suspense fallback={<Logo preload sizeClassName={logoSize} />}>
            <SiteLogo preload sizeClassName={logoSize} />
          </Suspense>
          <nav aria-label="Main" className="hidden items-center lg:flex xl:gap-1">
            <Link href={NAV[0].href} className={link}>
              {NAV[0].label}
            </Link>
            <Suspense fallback={productsLink}>
              <MegaMenuSlot />
            </Suspense>
            {NAV.slice(1).map((item) => (
              <Link key={item.href} href={item.href} className={link}>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex min-w-0 flex-1 justify-end">
            <Suspense fallback={<div className="h-11" />}>
              <ActionsSlot />
            </Suspense>
          </div>
        </Container>
      </header>
    </>
  );
}
