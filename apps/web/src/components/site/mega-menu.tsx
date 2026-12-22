"use client";

import { cn } from "@goplay/ui/lib/utils";
import { ArrowRight, ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

import type { Menu } from "@/lib/public-api";

type Tab = "products" | "services";

/**
 * "Products & Services" mega menu (design: Products & Services menu v4).
 * Left: the two tabs with a short description. Right: the groups of the active tab.
 * Opens on click or hover; Escape, a click outside or navigating closes it.
 */
export function MegaMenu({ menu }: { menu: Menu }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("products");
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const hoverOpenedAt = useRef(0);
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
    if (!open) hoverOpenedAt.current = Date.now();
    setOpen(true);
  };
  // Hover opens the panel just before the click lands: don't let that click close it again.
  const toggle = () => {
    if (open && Date.now() - hoverOpenedAt.current < 600) return;
    setOpen((v) => !v);
  };
  const hoverClose = () => {
    closeTimer.current = window.setTimeout(() => setOpen(false), 150);
  };

  const groups = tab === "products" ? menu.product_groups : menu.service_groups;
  const base = tab === "products" ? "/products" : "/services";
  const tabs: { key: Tab; title: string; text: string }[] = [
    {
      key: "products",
      title: "Products",
      // TODO(content): confirm tab descriptions with the CRD.
      text: `Turf, courts, equipment and gear for ${menu.product_count} sports and play needs.`,
    },
    {
      key: "services",
      title: "Services",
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
          "inline-flex items-center gap-1 rounded-md px-3 py-2 text-[15px] font-medium transition-colors",
          open ? "text-brand-blue" : "text-slate-brand hover:text-brand-blue",
        )}
      >
        Products &amp; Services
        <ChevronDown
          className={cn("size-4 transition-transform", open && "rotate-180")}
          aria-hidden
        />
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="absolute inset-x-0 top-full z-50 px-4 pt-2 sm:px-6 lg:px-8"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-6 rounded-2xl border border-line bg-white p-6 shadow-xl">
          <div className="flex flex-col gap-2" role="tablist" aria-label="Products or services">
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => setTab(t.key)}
                onMouseEnter={() => setTab(t.key)}
                onFocus={() => setTab(t.key)}
                className={cn(
                  "rounded-xl p-5 text-left transition-colors",
                  tab === t.key ? "bg-brand-blue/8" : "hover:bg-paper",
                )}
              >
                <span className="block text-lg font-semibold text-ink">{t.title}</span>
                <span className="mt-1 block text-sm text-slate-brand">{t.text}</span>
              </button>
            ))}
          </div>

          <div role="tabpanel" className="flex min-h-80 flex-col">
            <div className="flex-1 space-y-5">
              {groups.map((group) => (
                <div key={group.value}>
                  <p className="mb-2 text-xs font-semibold tracking-widest text-slate-brand/70 uppercase">
                    {group.label}
                  </p>
                  <ul className="grid grid-cols-3 gap-x-6 gap-y-1">
                    {group.items.map((item) => (
                      <li key={item.slug}>
                        <Link
                          href={`${base}/${item.slug}`}
                          className="block rounded py-1 text-[15px] text-ink hover:text-brand-blue"
                        >
                          {item.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-6 border-t border-dashed border-line pt-4">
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
        </div>
      </div>
    </div>
  );
}
