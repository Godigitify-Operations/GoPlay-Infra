"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FaCaretDown } from "react-icons/fa6";
import { LuArrowRight, LuShoppingCart } from "react-icons/lu";

import { routes } from "@/config/routes";
import { mainNav } from "@/config/site";
import { shellCopy } from "@/content/en/public-shell";
import { cn } from "@/lib/utils";
import { initHeaderTheme } from "@/components/motion/header-theme";
import { startLenis, stopLenis } from "@/components/motion/smooth-scroll";

import { MegaMenu } from "./mega-menu/mega-menu";
import type { MenuGroup, MenuPromos } from "./mega-menu/types";
import { MobileNav } from "./mobile-nav";
import { SearchLink } from "./search-link";

type SiteHeaderProps = {
  productGroups: MenuGroup[];
  serviceGroups: MenuGroup[];
  promos: MenuPromos;
  phone: string;
  email: string;
  cartCount?: number;
};

// Enough time to move the mouse from the button to the menu.
const hoverDelay = { open: 80, close: 250 };

const megaMenuId = "products-services-menu";
const mobileMenuId = "mobile-menu";

const navLinkClass =
  "relative flex h-16 items-center px-3 text-[14px] font-medium whitespace-nowrap text-[#334155] transition-colors duration-150 hover:text-[#0B0F19] after:absolute after:inset-x-3 after:bottom-0 after:h-[2px] after:origin-center after:scale-x-0 after:bg-[#0B0F19] after:opacity-0 after:transition-all after:duration-200 after:ease-out hover:after:scale-x-100 hover:after:opacity-100";

export function SiteHeader({
  productGroups,
  serviceGroups,
  promos,
  phone,
  email,
  cartCount = 2,
}: SiteHeaderProps) {
  const [openMenu, setOpenMenu] = useState<"mega" | "mobile" | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const megaButtonRef = useRef<HTMLButtonElement>(null);
  const mobileButtonRef = useRef<HTMLButtonElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const openedByHover = useRef(false);
  const openMenuRef = useRef<"mega" | "mobile" | null>(null);
  const megaOpen = openMenu === "mega";
  const mobileOpen = openMenu === "mobile";

  useEffect(() => {
    openMenuRef.current = openMenu;
    if (openMenu) {
      stopLenis();
      if (headerRef.current) headerRef.current.dataset.on = "light";
    } else {
      startLenis();
    }
  }, [openMenu]);

  useEffect(() => {
    const headerEl = headerRef.current;
    if (!headerEl) return;
    return initHeaderTheme(headerEl, {
      isMenuOpen: () => openMenuRef.current !== null,
    });
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 80);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => () => clearTimeout(hoverTimer.current), []);

  useEffect(() => {
    if (!openMenu) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpenMenu(null);
      (openMenu === "mega" ? megaButtonRef : mobileButtonRef).current?.focus();
    }
    function onOutside(event: Event) {
      if (openMenu === "mobile") return;
      if (!headerRef.current?.contains(event.target as Node)) setOpenMenu(null);
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onOutside);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onOutside);
    };
  }, [openMenu]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  function onHeaderClick(event: React.MouseEvent) {
    if (!(event.target as Element).closest("a")) return;
    clearTimeout(hoverTimer.current);
    setOpenMenu(null);
  }

  function onMegaEnter(event: React.PointerEvent) {
    if (event.pointerType !== "mouse") return;
    clearTimeout(hoverTimer.current);
    if (megaOpen) return;
    hoverTimer.current = setTimeout(() => {
      openedByHover.current = true;
      setOpenMenu("mega");
    }, hoverDelay.open);
  }

  function onMegaLeave(event: React.PointerEvent) {
    if (event.pointerType !== "mouse") return;
    clearTimeout(hoverTimer.current);
    if (!megaOpen || !openedByHover.current) return;
    hoverTimer.current = setTimeout(() => setOpenMenu(null), hoverDelay.close);
  }

  // A click keeps a menu opened by hover open; the next click closes it.
  function onMegaClick() {
    clearTimeout(hoverTimer.current);
    const keepOpen = !megaOpen || openedByHover.current;
    openedByHover.current = false;
    setOpenMenu(keepOpen ? "mega" : null);
  }

  return (
    <header
      ref={headerRef}
      data-on="light"
      onClick={onHeaderClick}
      className={cn(
        "sticky top-0 z-50 border-b border-goplay-line transition-[background-color,border-color,color,backdrop-filter] duration-300 ease-out",
        scrolled
          ? "bg-white/80 backdrop-blur-[16px]"
          : "bg-white/95 backdrop-blur-sm",
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-5 lg:px-6">
        <div className="flex items-center gap-6 xl:gap-8">
          <Link href={routes.home} className="shrink-0">
            <Image
              src="/images/logo.png"
              alt={shellCopy.logoAlt}
              width={480}
              height={343}
              loading="eager"
              sizes="72px"
              className="h-10 w-auto lg:h-11"
            />
          </Link>

          <nav
            aria-label={shellCopy.mainNavigation}
            className="hidden items-center gap-1 lg:flex"
          >
            <Link href={routes.public.about} className={navLinkClass}>
              {shellCopy.about}
            </Link>
            <div
              className="relative"
              onPointerEnter={onMegaEnter}
              onPointerLeave={onMegaLeave}
            >
              <button
                ref={megaButtonRef}
                type="button"
                aria-expanded={megaOpen}
                aria-controls={megaMenuId}
                onClick={onMegaClick}
                className={cn(
                  navLinkClass,
                  "cursor-pointer gap-1.5",
                  megaOpen &&
                    "font-semibold text-[#0B0F19] after:scale-x-100 after:opacity-100",
                )}
              >
                <span>{shellCopy.productsAndServices}</span>
                <FaCaretDown
                  aria-hidden
                  className={cn(
                    "size-3 transition-transform duration-150",
                    megaOpen && "rotate-180",
                  )}
                />
              </button>
            </div>
            {mainNav.map((item) => (
              <Link key={item.href} href={item.href} className={navLinkClass}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5 lg:gap-3.5">
          <SearchLink />

          <Link
            href={routes.public.cart}
            aria-label={`${shellCopy.cart} (${cartCount})`}
            className="relative flex size-10 items-center justify-center rounded-full text-[#0B0F19] transition-colors hover:bg-[#F4F5F7]"
          >
            <LuShoppingCart aria-hidden className="size-[19px] stroke-[1.6]" />
            {cartCount > 0 && (
              <span className="absolute top-1 right-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#0B0F19] px-1 text-[10px] leading-none font-semibold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          <Link
            href={routes.public.quote}
            className="group hidden h-10 items-center gap-2 rounded-full bg-[#0B0F19] px-5 text-[14px] font-medium whitespace-nowrap text-white transition-colors hover:bg-[#1E293B] lg:inline-flex"
          >
            <span>{shellCopy.getQuote}</span>
            <LuArrowRight
              aria-hidden
              className="size-3.5 stroke-[2] transition-transform group-hover:translate-x-0.5"
            />
          </Link>

          <button
            ref={mobileButtonRef}
            type="button"
            className="flex size-10 cursor-pointer flex-col items-center justify-center gap-[6px] rounded-full text-[#0B0F19] transition-colors hover:bg-[#F4F5F7] lg:hidden"
            aria-label={mobileOpen ? shellCopy.closeMenu : shellCopy.openMenu}
            aria-expanded={mobileOpen}
            aria-controls={mobileMenuId}
            onClick={() => setOpenMenu(mobileOpen ? null : "mobile")}
          >
            <span className="block h-[1.5px] w-5 rounded-full bg-[#0B0F19]" />
            <span className="block h-[1.5px] w-5 rounded-full bg-[#0B0F19]" />
          </button>
        </div>
      </div>

      {megaOpen && (
        <MegaMenu
          id={megaMenuId}
          productGroups={productGroups}
          serviceGroups={serviceGroups}
          promos={promos}
          onPointerEnter={onMegaEnter}
          onPointerLeave={onMegaLeave}
        />
      )}

      {mobileOpen && (
        <MobileNav
          id={mobileMenuId}
          productGroups={productGroups}
          serviceGroups={serviceGroups}
          phone={phone}
          email={email}
          cartCount={cartCount}
          onClose={() => {
            setOpenMenu(null);
            mobileButtonRef.current?.focus();
          }}
        />
      )}
    </header>
  );
}
