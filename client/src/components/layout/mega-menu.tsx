"use client";

import { ArrowRight, ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

import { MediaImage } from "@/components/sections/media-image";
import { CourtScene } from "@/components/sections/play-scene";
import type { Menu, PublicMedia } from "@/lib/api/public";
import { groupDot } from "@/lib/site";
import { cn } from "@/lib/utils";

type Tab = "products" | "services";

/**
 * "Products & Services" mega menu (design: Products & Services menu v4).
 * Left: the two tabs with a short description. Middle: the groups of the active tab.
 * Right (wide screens): the multi-sport court card.
 * Opens on click or hover; Escape, a click outside or navigating closes it.
 */
export function MegaMenu({
  menu,
  courts,
}: {
  menu: Menu;
  /** The Multi Sports category for the card; null leaves the card out. */
  courts: { image: PublicMedia | null } | null;
}) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("products");
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const openedByHover = useRef(false);
  const panelId = useId();
  const pathname = usePathname();

  // Close after navigating.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    }
    function onClick(e: MouseEvent) {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const hoverOpen = () => {
    window.clearTimeout(closeTimer.current);
    if (!open) openedByHover.current = true;
    setOpen(true);
  };
  // Hover (or a tap, which browsers also report as hover) opens the panel before the click
  // lands: that first click keeps it open, the next one closes it.
  const toggle = () => {
    if (open && openedByHover.current) {
      openedByHover.current = false;
      return;
    }
    openedByHover.current = false;
    setOpen((v) => !v);
  };
  const hoverClose = () => {
    closeTimer.current = window.setTimeout(() => setOpen(false), 150);
  };

  const groups = tab === "products" ? menu.product_groups : menu.service_groups;
  const base = tab === "products" ? "/products" : "/services";
  const tabs: { key: Tab; title: string; badge: string; text: string }[] = [
    {
      key: "products",
      title: "Products",
      badge: `${menu.product_count} products`,
      // TODO(content): confirm tab descriptions with the CRD.
      text: `Turf, courts, equipment and gear for ${menu.product_count} sports and play needs.`,
    },
    {
      key: "services",
      title: "Services",
      badge: `${menu.service_groups.length} groups`,
      text: "We design, supply and install sports surfaces, play equipment, courts and furniture.",
    },
  ];

  return (
    <div ref={root} onMouseEnter={hoverOpen} onMouseLeave={hoverClose}>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
        className={cn(
          "relative inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[15px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-brand-blue xl:px-3.5",
          open ? "bg-brand-blue/8 text-brand-blue" : "text-ink hover:text-brand-blue",
        )}
      >
        Products &amp; Services
        <ChevronDown
          className={cn("size-4 transition-transform", open && "rotate-180")}
          aria-hidden
        />
      </button>

      <div id={panelId} hidden={!open} className="absolute inset-x-0 top-full z-50">
        {/* Dims the page. Not clickable, so moving onto it closes the menu. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-screen animate-in bg-ink/45 duration-200 fade-in-0"
        />
        <div className="px-4 pt-2 lg:px-8">
          <div className="mx-auto grid max-h-[calc(100dvh-6.5rem)] max-w-7xl animate-in grid-cols-[17rem_minmax(0,1fr)] gap-6 overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl duration-200 fade-in-0 slide-in-from-top-2 xl:grid-cols-[18.5rem_minmax(0,1fr)_17.5rem] xl:p-6">
            <div className="flex flex-col gap-2">
              <div role="tablist" aria-label="Products or services" className="space-y-2">
                {tabs.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    role="tab"
                    aria-selected={tab === t.key}
                    aria-controls={`${panelId}-list`}
                    onClick={() => setTab(t.key)}
                    onMouseEnter={() => setTab(t.key)}
                    onFocus={() => setTab(t.key)}
                    className={cn(
                      "w-full rounded-2xl border p-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-brand-blue",
                      tab === t.key
                        ? "border-brand-blue/20 bg-brand-blue/6"
                        : "border-transparent hover:bg-paper",
                    )}
                  >
                    <span className="flex items-center justify-between gap-3">
                      <span className="text-lg font-semibold text-ink">{t.title}</span>
                      <span className="rounded-full border border-line bg-white px-2 py-0.5 text-xs font-semibold text-brand-blue">
                        {t.badge}
                      </span>
                    </span>
                    <span className="mt-1.5 block text-sm leading-relaxed text-slate-brand">
                      {t.text}
                    </span>
                  </button>
                ))}
              </div>
              <div className="mt-auto rounded-2xl bg-paper p-5 text-sm">
                <p className="font-semibold text-ink">Not sure what you need?</p>
                <p className="mt-1 text-slate-brand">
                  Tell us the space. We will suggest the build.
                </p>
                <Link
                  href="/contact"
                  className="group mt-3 inline-flex items-center gap-2 font-semibold text-brand-blue"
                >
                  Talk to an expert
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Link>
              </div>
            </div>

            <div role="tabpanel" id={`${panelId}-list`} className="flex min-h-[32rem] flex-col">
              <div className="flex-1 space-y-4">
                {groups.map((group, i) => (
                  <div key={group.value}>
                    <p className="mb-1.5 flex items-center gap-2 text-xs font-bold tracking-wider text-slate-brand uppercase">
                      <span className={cn("size-[7px] rounded-full", groupDot(i))} aria-hidden />
                      {group.label}
                    </p>
                    <ul className="grid grid-cols-3 gap-x-4">
                      {group.items.map((item) => (
                        <li key={item.slug}>
                          <Link
                            href={`${base}/${item.slug}`}
                            className="-mx-2 block rounded-lg px-2 py-1 text-[15px] leading-snug text-ink transition-colors hover:bg-brand-blue/6 hover:text-brand-blue focus-visible:outline-2 focus-visible:outline-brand-blue"
                          >
                            {item.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="mt-4 border-t border-dashed border-line pt-4">
                <Link
                  href={base}
                  className="group inline-flex items-center gap-3 font-semibold text-brand-blue"
                >
                  {tab === "products"
                    ? `Explore all ${menu.product_count} products`
                    : `Explore all ${menu.service_count} services`}
                  <span className="flex size-8 items-center justify-center rounded-full bg-brand-blue/10 transition-transform group-hover:translate-x-0.5">
                    <ArrowRight className="size-4" aria-hidden />
                  </span>
                </Link>
              </div>
            </div>

            {courts && (
              <Link
                href="/products/multi-sports"
                className="group relative hidden overflow-hidden rounded-2xl bg-ink text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue xl:flex xl:flex-col xl:justify-end"
              >
                {courts.image?.type === "image" ? (
                  <MediaImage
                    media={courts.image}
                    alt=""
                    className="absolute inset-0 rounded-none"
                    sizes="280px"
                  />
                ) : (
                  <CourtScene className="absolute inset-0 size-full transition-transform duration-500 group-hover:scale-105" />
                )}
                <span className="absolute inset-0 bg-linear-to-t from-ink via-ink/60 via-35% to-transparent to-70%" />
                <span className="relative p-5">
                  <span className="block text-xl leading-snug font-bold">
                    Multi-sport courts that fit any campus
                  </span>
                  <span className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-3.5 py-2 text-sm font-semibold text-brand-blue">
                    See court products
                    <ArrowRight className="size-4" aria-hidden />
                  </span>
                </span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
