"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { routes } from "@/config/routes";
import { site } from "@/config/site";
import { announcements } from "@/content/navbar";
import { useCartCount } from "@/hooks/use-cart-count";
import type { IndustryNavItem } from "@/lib/api/industries";
import { cn } from "@/lib/utils";

import { MegaMenu } from "../mega-menu/mega-menu";
import type { MenuGroup, MenuPromos } from "../mega-menu/types";
import { AccountMenu } from "./account-menu";
import { AnnouncementBar } from "./announcement-bar";
import { CartButton } from "./cart-button";
import { IndustriesMenu } from "./industries-menu";
import { MobileActionBar } from "./mobile-action-bar";
import { MobileHeaderBar, MobileSearchShelf } from "./mobile-header";
import { MobileMenu } from "./mobile-menu";
import { MobileSearch } from "./mobile-search";
import { NavLinks } from "./nav-links";
import { SearchPill } from "./search-pill";
import type { NavbarUserSession } from "./types";

type SiteHeaderProps = {
  productGroups: MenuGroup[];
  serviceGroups: MenuGroup[];
  industriesNav?: readonly IndustryNavItem[];
  promos: MenuPromos;
  phone: string;
  email: string;
  cartCount?: number;
  session?: NavbarUserSession;
};

const hoverDelay = { open: 80, close: 250 };
const megaMenuId = "products-services-menu";
const industriesMenuId = "industries-menu";

export function SiteHeader({
  productGroups,
  serviceGroups,
  industriesNav = [],
  promos,
  phone,
  cartCount = 0,
  session = null,
}: SiteHeaderProps) {
  const liveCartCount = useCartCount();
  const effectiveCartCount = liveCartCount || cartCount;
  const [megaOpen, setMegaOpen] = useState(false);
  const [indOpen, setIndOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const megaButtonRef = useRef<HTMLButtonElement>(null);
  const indButtonRef = useRef<HTMLButtonElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const indTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const openedByHover = useRef(false);
  const indOpenedByHover = useRef(false);

  // Scrolled state threshold: 120px (desktop compacts 84->68; mobile moves search into bar).
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 120);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(
    () => () => {
      clearTimeout(hoverTimer.current);
      clearTimeout(indTimer.current);
    },
    [],
  );

  // Close menus on Esc, outside click, or focus leaving header.
  useEffect(() => {
    if (!megaOpen && !indOpen) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (indOpen) {
        setIndOpen(false);
        indButtonRef.current?.focus();
      }
      if (megaOpen) {
        setMegaOpen(false);
        megaButtonRef.current?.focus();
      }
    }
    function onOutside(event: Event) {
      if (!headerRef.current?.contains(event.target as Node)) {
        setMegaOpen(false);
        setIndOpen(false);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onOutside);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onOutside);
    };
  }, [megaOpen, indOpen]);

  function onHeaderClick(event: React.MouseEvent) {
    if (!(event.target as Element).closest("a")) return;
    clearTimeout(hoverTimer.current);
    clearTimeout(indTimer.current);
    setMegaOpen(false);
    setIndOpen(false);
  }

  function onMegaEnter(event: React.PointerEvent) {
    if (event.pointerType !== "mouse") return;
    clearTimeout(hoverTimer.current);
    clearTimeout(indTimer.current);
    setIndOpen(false);
    if (megaOpen) return;
    hoverTimer.current = setTimeout(() => {
      openedByHover.current = true;
      setMegaOpen(true);
    }, hoverDelay.open);
  }

  function onMegaLeave(event: React.PointerEvent) {
    if (event.pointerType !== "mouse") return;
    clearTimeout(hoverTimer.current);
    if (!megaOpen || !openedByHover.current) return;
    hoverTimer.current = setTimeout(() => setMegaOpen(false), hoverDelay.close);
  }

  function onMegaClick() {
    clearTimeout(hoverTimer.current);
    clearTimeout(indTimer.current);
    setIndOpen(false);
    const keepOpen = !megaOpen || openedByHover.current;
    openedByHover.current = false;
    setMegaOpen(keepOpen);
  }

  function onIndustriesEnter(event: React.PointerEvent) {
    if (event.pointerType !== "mouse") return;
    clearTimeout(indTimer.current);
    clearTimeout(hoverTimer.current);
    setMegaOpen(false);
    if (indOpen) return;
    indTimer.current = setTimeout(() => {
      indOpenedByHover.current = true;
      setIndOpen(true);
    }, 150);
  }

  function onIndustriesLeave(event: React.PointerEvent) {
    if (event.pointerType !== "mouse") return;
    clearTimeout(indTimer.current);
    if (!indOpen || !indOpenedByHover.current) return;
    indTimer.current = setTimeout(() => setIndOpen(false), 200);
  }

  function onIndustriesToggle() {
    clearTimeout(indTimer.current);
    clearTimeout(hoverTimer.current);
    setMegaOpen(false);
    const keepOpen = !indOpen || indOpenedByHover.current;
    indOpenedByHover.current = false;
    setIndOpen(keepOpen);
  }

  return (
    <>
      {/* Accessible skip link before announcement */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-[#0033B8] focus:px-4 focus:py-2 focus:text-[14px] focus:font-bold focus:text-white focus:shadow-lg"
      >
        Skip to content
      </a>

      {/* Announcement bar scrolls away naturally with the page */}
      <AnnouncementBar items={announcements} />

      {/* Main sticky header (never hides on scroll down; stays white always) */}
      <header
        ref={headerRef}
        data-on="light"
        onClick={onHeaderClick}
        className={cn(
          "sticky top-0 z-50 border-b border-[#E6ECF2] bg-white transition-shadow duration-300 ease-out",
          scrolled && "lg:shadow-[0_10px_30px_-18px_rgba(20,36,56,0.35)]",
        )}
      >
        {/* Desktop bar (68px -> 60px after 120px scroll) */}
        <div
          className={cn(
            "mx-auto hidden max-w-[1440px] items-center justify-between gap-4 px-8 transition-[height] duration-300 ease-out lg:flex xl:px-10",
            scrolled ? "h-[60px]" : "h-[68px]",
          )}
        >
          <Link href={routes.home} className="shrink-0">
            <Image
              src="/images/logo.png"
              alt={site.name}
              width={480}
              height={343}
              loading="eager"
              sizes="110px"
              className={cn(
                "w-auto object-contain transition-[height] duration-300 ease-out",
                scrolled ? "h-[38px]" : "h-[44px]",
              )}
            />
          </Link>

          <NavLinks
            megaOpen={megaOpen}
            megaMenuId={megaMenuId}
            megaButtonRef={megaButtonRef}
            onMegaClick={onMegaClick}
            onMegaEnter={onMegaEnter}
            onMegaLeave={onMegaLeave}
            industriesOpen={indOpen}
            industriesMenuId={industriesMenuId}
            hasIndustries={industriesNav.length > 0}
            industriesButtonRef={indButtonRef}
            onIndustriesToggle={onIndustriesToggle}
            onIndustriesEnter={onIndustriesEnter}
            onIndustriesLeave={onIndustriesLeave}
          />

          <div className="flex shrink-0 items-center gap-2">
            <SearchPill />
            <AccountMenu session={session} />
            <CartButton count={effectiveCartCount} />
          </div>
        </div>

        {/* Mobile constant-height bar */}
        <MobileHeaderBar
          cartCount={effectiveCartCount}
          scrolled={scrolled}
          onOpenSearch={() => setMobileSearchOpen(true)}
          onOpenMenu={() => setMobileMenuOpen(true)}
        />

        {/* Existing Products & Services mega menu re-attached cleanly */}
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

        {/* Industries dropdown (desktop state G) */}
        {indOpen && industriesNav.length > 0 && (
          <IndustriesMenu
            id={industriesMenuId}
            items={industriesNav}
            onPointerEnter={onIndustriesEnter}
            onPointerLeave={onIndustriesLeave}
            onClose={() => setIndOpen(false)}
          />
        )}
      </header>

      {/* Mobile non-sticky search field + quick chips (scrolls away cleanly) */}
      <MobileSearchShelf onOpenSearch={() => setMobileSearchOpen(true)} />

      {/* Mobile sheets (menu + full-screen search) */}
      <MobileMenu
        open={mobileMenuOpen}
        onOpenChange={setMobileMenuOpen}
        session={session}
        phone={phone}
        industriesNav={industriesNav}
      />
      <MobileSearch
        open={mobileSearchOpen}
        onOpenChange={setMobileSearchOpen}
      />

      {/* Mobile bottom action bar (hidden on shop/cart/checkout/account/auth/contact) */}
      <MobileActionBar phone={phone} />
    </>
  );
}
