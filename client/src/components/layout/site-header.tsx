"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LuChevronDown, LuMenu, LuSearch, LuShoppingCart, LuX } from "react-icons/lu";

import { ButtonLink } from "@/components/sections/button-link";
import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { mainNav } from "@/config/site";
import { shellCopy } from "@/content/en/public-shell";

type MenuGroup = {
  name: string;
  links: { label: string; href: string }[];
};

type SiteHeaderProps = {
  productGroups: MenuGroup[];
  serviceGroups: MenuGroup[];
};

const linkClass =
  "flex min-h-11 items-center rounded-lg px-3 font-semibold hover:text-primary";

function MenuColumn({
  title,
  groups,
  allLabel,
  allHref,
}: {
  title: string;
  groups: MenuGroup[];
  allLabel: string;
  allHref: string;
}) {
  return (
    <div className="flex flex-1 flex-col gap-4">
      <h2 className="text-xl font-bold">{title}</h2>
      {groups.map((group) => (
        <div key={group.name} className="flex flex-col gap-1">
          <h3 className="text-sm font-semibold text-muted-foreground">
            {group.name}
          </h3>
          <ul className="grid grid-cols-2 gap-x-4 lg:grid-cols-3">
            {group.links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="block py-1 hover:text-primary">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <Link href={allHref} className="font-semibold text-primary hover:underline">
        {allLabel}
      </Link>
    </div>
  );
}

export function SiteHeader({ productGroups, serviceGroups }: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const open = menuOpen || mobileOpen;

  function closeAll() {
    setMenuOpen(false);
    setMobileOpen(false);
  }

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeAll();
    }
    function onPointerDown(event: PointerEvent) {
      if (!headerRef.current?.contains(event.target as Node)) closeAll();
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  function onHeaderClick(event: React.MouseEvent) {
    if ((event.target as Element).closest("a")) closeAll();
  }

  return (
    <header
      ref={headerRef}
      onClick={onHeaderClick}
      className="sticky top-0 z-40 border-b bg-background px-5"
    >
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-4">
        <Link href={routes.home} className="shrink-0">
          <Image
            src="/images/logo.png"
            alt={shellCopy.logoAlt}
            width={480}
            height={343}
            loading="eager"
            sizes="80px"
            className="h-13 w-auto"
          />
        </Link>

        <nav aria-label={shellCopy.mainNavigation} className="hidden items-center lg:flex">
          <Link href={routes.public.about} className={linkClass}>
            {shellCopy.about}
          </Link>
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="products-services-menu"
            onClick={() => setMenuOpen((value) => !value)}
            className={`${linkClass} cursor-pointer gap-1.5`}
          >
            {shellCopy.productsAndServices}
            <LuChevronDown aria-hidden className={menuOpen ? "rotate-180" : ""} />
          </button>
          {mainNav.map((item) => (
            <Link key={item.href} href={item.href} className={linkClass}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={routes.public.search}
            aria-label={shellCopy.search}
            className="flex size-11 items-center justify-center rounded-lg border hover:text-primary"
          >
            <LuSearch aria-hidden className="size-5" />
          </Link>
          <Link
            href={routes.public.cart}
            aria-label={shellCopy.cart}
            className="flex size-11 items-center justify-center rounded-lg border hover:text-primary"
          >
            <LuShoppingCart aria-hidden className="size-5" />
          </Link>
          <ButtonLink href={routes.public.quote} className="hidden sm:inline-flex">
            {shellCopy.getQuote}
          </ButtonLink>
          <Button
            variant="outline"
            className="size-11 lg:hidden"
            aria-label={mobileOpen ? shellCopy.closeMenu : shellCopy.openMenu}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileOpen((value) => !value)}
          >
            {mobileOpen ? <LuX className="size-5" /> : <LuMenu className="size-5" />}
          </Button>
        </div>
      </div>

      {menuOpen && (
        <div
          id="products-services-menu"
          className="absolute inset-x-5 top-full mx-auto mt-2 hidden max-h-[calc(100dvh-6rem)] max-w-6xl gap-10 overflow-y-auto rounded-2xl border bg-card p-6 shadow-xl lg:flex"
        >
          <MenuColumn
            title={shellCopy.products}
            groups={productGroups}
            allLabel={shellCopy.allProducts}
            allHref={routes.public.products}
          />
          <MenuColumn
            title={shellCopy.services}
            groups={serviceGroups}
            allLabel={shellCopy.allServices}
            allHref={routes.public.services}
          />
        </div>
      )}

      {mobileOpen && (
        <nav
          id="mobile-menu"
          aria-label={shellCopy.mainNavigation}
          className="absolute inset-x-0 top-full flex max-h-[calc(100dvh-4.5rem)] flex-col overflow-y-auto border-b bg-card px-5 py-3 shadow-xl lg:hidden"
        >
          {[
            { label: shellCopy.products, href: routes.public.products },
            { label: shellCopy.services, href: routes.public.services },
            { label: shellCopy.about, href: routes.public.about },
            ...mainNav,
            { label: shellCopy.login, href: routes.public.login },
            { label: shellCopy.getQuote, href: routes.public.quote },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex min-h-12 items-center border-b text-lg font-semibold last:border-b-0"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
