"use client";

import { Button } from "@goplay/ui/components/button";
import { ChevronDown, Menu as MenuIcon, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import type { Menu } from "@/lib/public-api";
import { NAV } from "@/lib/site";

/** Small screens: a full-height panel with the same links as the desktop header. */
export function MobileNav({ menu }: { menu: Menu | null }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const sections = menu
    ? [
        { title: "Products", base: "/products", groups: menu.product_groups },
        { title: "Services", base: "/services", groups: menu.service_groups },
      ]
    : [];

  return (
    <div className="lg:hidden">
      <Button
        variant="ghost"
        size="icon"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X className="size-6" /> : <MenuIcon className="size-6" />}
      </Button>
      {open && (
        <nav
          id="mobile-nav"
          aria-label="Main"
          className="fixed inset-x-0 top-[109px] bottom-0 z-50 overflow-y-auto border-t border-line bg-white px-4 py-4"
        >
          <ul className="space-y-1">
            <li>
              <Link href="/about" className="block rounded-lg px-3 py-3 font-medium text-ink">
                About
              </Link>
            </li>
            {sections.map((section) => (
              <li key={section.title}>
                <details className="group rounded-lg">
                  <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-3 font-medium text-ink">
                    {section.title}
                    <ChevronDown
                      className="size-4 transition-transform group-open:rotate-180"
                      aria-hidden
                    />
                  </summary>
                  <div className="space-y-4 px-3 pb-3">
                    {section.groups.map((group) => (
                      <div key={group.value}>
                        <p className="mb-1 text-xs font-semibold tracking-widest text-slate-brand/70 uppercase">
                          {group.label}
                        </p>
                        <ul className="grid grid-cols-2 gap-1">
                          {group.items.map((item) => (
                            <li key={item.slug}>
                              <Link
                                href={`${section.base}/${item.slug}`}
                                className="block py-1.5 text-sm text-ink"
                              >
                                {item.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                    <Link
                      href={section.base}
                      className="block text-sm font-semibold text-brand-blue"
                    >
                      All {section.title.toLowerCase()}
                    </Link>
                  </div>
                </details>
              </li>
            ))}
            {NAV.filter((n) => n.href !== "/about").map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="block rounded-lg px-3 py-3 font-medium text-ink">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <Button asChild size="lg" className="mt-4 w-full">
            <Link href="/quote">Get a quote</Link>
          </Button>
        </nav>
      )}
    </div>
  );
}
