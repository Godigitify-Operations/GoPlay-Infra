"use client";

import { ArrowRight, Menu as MenuIcon, Search, ShoppingCart, X } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { MobileNav } from "@/components/layout/mobile-nav";
import type { Menu } from "@/lib/api/public";
import { cn } from "@/lib/utils";

// Loaded the first time someone searches.
const SearchDialog = dynamic(() => import("@/components/layout/search-dialog"), { ssr: false });

const square =
  "inline-flex h-11 min-w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-white text-ink transition-colors hover:border-brand-blue/40 hover:text-brand-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue";

/** Right side of the header: search, cart, quote button and (below lg) the menu. */
export function HeaderActions({ menu, phone }: { menu: Menu | null; phone: React.ReactNode }) {
  const [searching, setSearching] = useState(false);
  const [searchLoaded, setSearchLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const menuButton = useRef<HTMLButtonElement>(null);

  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
    setQuery("");
  }

  const openSearch = () => {
    setSearchLoaded(true);
    setSearching(true);
  };
  const toggleMenu = () => {
    setOpen((v) => !v);
    setQuery("");
  };

  // "/" opens search, unless the visitor is typing somewhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      const el = e.target as HTMLElement;
      if (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
      e.preventDefault();
      setSearchLoaded(true);
      setSearching(true);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // While the menu covers the page: no scrolling or tabbing behind it.
  useEffect(() => {
    if (!open) return;
    const behind = [document.getElementById("main"), document.querySelector("footer")];
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    behind.forEach((el) => el?.setAttribute("inert", ""));
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    // Rotating a tablet can switch to the desktop header.
    const desktop = window.matchMedia("(min-width: 64rem)");
    const onDesktop = () => desktop.matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onDesktop);
    return () => {
      document.body.style.overflow = overflow;
      behind.forEach((el) => el?.removeAttribute("inert"));
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [open]);

  return (
    <div className={cn("flex items-center justify-end gap-2 xl:gap-3", open && "min-w-0 flex-1")}>
      {open ? (
        <label className="relative min-w-0 flex-1 md:max-w-md">
          <span className="sr-only">Search products and services</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-brand"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            className="h-11 w-full rounded-xl border border-line bg-paper pr-3 pl-10 text-base text-ink outline-none placeholder:text-slate-brand focus:border-brand-blue"
          />
        </label>
      ) : (
        <button
          type="button"
          onClick={openSearch}
          aria-label="Search"
          aria-keyshortcuts="/"
          className={cn(square, "xl:gap-2.5 xl:px-3.5")}
        >
          <Search className="size-[18px]" aria-hidden />
          <span className="hidden text-[15px] font-medium xl:inline">Search</span>
          <kbd className="hidden rounded border border-line px-1.5 font-sans text-xs text-slate-brand xl:inline">
            /
          </kbd>
        </button>
      )}

      {/* TODO(Part D): red badge with the number of items, once the cart exists. */}
      <Link href="/cart" aria-label="Cart" className={square}>
        <ShoppingCart className="size-5" aria-hidden />
      </Link>

      <Link
        href="/quote"
        className="group hidden h-11 shrink-0 items-center gap-2.5 rounded-xl bg-brand-blue px-5 text-[15px] font-semibold text-white shadow-lg shadow-brand-blue/25 transition hover:bg-brand-blue/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue lg:inline-flex"
      >
        Get a quote
        <ArrowRight
          className="size-4 transition-transform group-hover:translate-x-0.5"
          aria-hidden
        />
      </Link>

      <button
        ref={menuButton}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={toggleMenu}
        className={cn(
          square,
          "lg:hidden",
          !open && "border-ink bg-ink text-white hover:text-white",
        )}
      >
        {open ? <X className="size-5" aria-hidden /> : <MenuIcon className="size-5" aria-hidden />}
      </button>

      {open && <MobileNav menu={menu} query={query} phone={phone} />}
      {searchLoaded && <SearchDialog menu={menu} open={searching} onOpenChange={setSearching} />}
    </div>
  );
}
