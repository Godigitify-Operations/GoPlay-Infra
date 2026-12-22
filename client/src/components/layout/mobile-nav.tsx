"use client";

import { ArrowRight, ChevronDown, ChevronRight, User } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import type { Menu } from "@/lib/api/public";
import { groupDot, NAV, quoteHref } from "@/lib/site";
import { cn } from "@/lib/utils";

type Tab = "products" | "services";

const chip =
  "flex min-h-11 items-center rounded-xl bg-paper px-3 py-2 text-[15px] leading-snug text-ink active:bg-brand-blue/10 hover:text-brand-blue";

/** Phones and tablets: the menu panel under the header. `query` comes from the header's search box. */
export function MobileNav({
  menu,
  query,
  phone,
}: {
  menu: Menu | null;
  query: string;
  phone: React.ReactNode;
}) {
  const [tab, setTab] = useState<Tab>("products");
  const search = query.trim().toLowerCase();

  return (
    <nav
      id="mobile-nav"
      aria-label="Main"
      className="fixed inset-x-0 top-16 bottom-0 flex flex-col border-t border-line bg-white lg:hidden"
    >
      <div className="flex-1 overflow-y-auto overscroll-contain px-4 pt-5 pb-8 sm:px-6">
        {search ? (
          <Results menu={menu} search={search} />
        ) : (
          <>
            {menu && <Catalogue menu={menu} tab={tab} onTab={setTab} />}
            <ul className="mt-6 grid gap-x-6 sm:grid-cols-2">
              {[
                ...(menu ? [] : [{ href: "/products", label: "Products" }]),
                ...NAV,
                {
                  href: quoteHref({ interest: "Bulk or team order" }),
                  label: "Bulk and team orders",
                },
                { href: "/track-order", label: "Track order" },
              ].map((item) => (
                <li key={item.href} className="border-b border-line">
                  <Link
                    href={item.href}
                    className="flex min-h-13 items-center justify-between font-semibold text-ink hover:text-brand-blue"
                  >
                    {item.label}
                    <ChevronRight className="size-4 text-slate-brand" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-[15px] text-slate-brand empty:hidden">
              {phone}
            </div>
          </>
        )}
      </div>

      <div className="flex gap-2.5 border-t border-line bg-white px-4 pt-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:px-6">
        <Link
          href="/login"
          className="flex h-12 flex-2 items-center justify-center gap-2 rounded-xl border border-line text-[15px] font-semibold text-ink"
        >
          <User className="size-4" aria-hidden />
          Log in
        </Link>
        <Link
          href="/quote"
          className="flex h-12 flex-3 items-center justify-center gap-2 rounded-xl bg-brand-blue text-[15px] font-semibold text-white"
        >
          Get a quote
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </nav>
  );
}

function Catalogue({ menu, tab, onTab }: { menu: Menu; tab: Tab; onTab: (tab: Tab) => void }) {
  const groups = tab === "products" ? menu.product_groups : menu.service_groups;
  const tabs = [
    { key: "products", label: "Products", count: menu.product_count },
    { key: "services", label: "Services", count: menu.service_count },
  ] as const;
  return (
    <section aria-label="Products and services">
      <p className="mb-3 text-xs font-bold tracking-widest text-slate-brand uppercase">
        Products &amp; Services
      </p>
      <div className="grid grid-cols-2 rounded-2xl bg-paper p-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            aria-pressed={tab === t.key}
            onClick={() => onTab(t.key)}
            className={cn(
              "h-11 rounded-xl text-[15px] font-semibold transition-colors",
              tab === t.key ? "bg-white text-brand-blue shadow-sm" : "text-slate-brand",
            )}
          >
            {t.label} · {t.count}
          </button>
        ))}
      </div>
      <div className="mt-2">
        {groups.map((group, i) => (
          // `name` makes these an accordion: opening one closes the others.
          <details
            key={`${tab}-${group.value}`}
            name={`menu-${tab}`}
            open={i === 0}
            className="group border-b border-line"
          >
            <summary className="flex min-h-13 cursor-pointer list-none items-center gap-3 font-semibold text-ink [&::-webkit-details-marker]:hidden">
              <span className={cn("size-2 rounded-full", groupDot(i))} aria-hidden />
              <span className="flex-1">{group.label}</span>
              <span className="text-xs font-normal text-slate-brand">{group.items.length}</span>
              <ChevronDown
                className="size-4 text-slate-brand transition-transform group-open:rotate-180 group-open:text-brand-blue"
                aria-hidden
              />
            </summary>
            <ul className="grid grid-cols-2 gap-2 pt-1 pb-4 sm:grid-cols-3 md:grid-cols-4">
              {group.items.map((item) => (
                <li key={item.slug}>
                  <Link href={`/${tab}/${item.slug}`} className={cn(chip, "h-full")}>
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
      <Link
        href={`/${tab}`}
        className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-brand-blue"
      >
        Explore all {tab === "products" ? menu.product_count : menu.service_count} {tab}
        <ArrowRight className="size-4" aria-hidden />
      </Link>
    </section>
  );
}

function Results({ menu, search }: { menu: Menu | null; search: string }) {
  const found = [
    ...(menu?.product_groups ?? []).flatMap((g) =>
      g.items.map((i) => ({ href: `/products/${i.slug}`, name: i.name, group: g.label })),
    ),
    ...(menu?.service_groups ?? []).flatMap((g) =>
      g.items.map((i) => ({ href: `/services/${i.slug}`, name: i.name, group: "Services" })),
    ),
  ].filter((i) => `${i.name} ${i.group}`.toLowerCase().includes(search));
  return (
    <div aria-live="polite">
      {found.length === 0 ? (
        <p className="py-6 text-center text-slate-brand">
          Nothing found. Try a sport, for example cricket.
        </p>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {found.map((i) => (
            <li key={i.href}>
              <Link href={i.href} className={cn(chip, "justify-between gap-3")}>
                <span className="font-medium">{i.name}</span>
                <span className="shrink-0 text-xs text-slate-brand">{i.group}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
