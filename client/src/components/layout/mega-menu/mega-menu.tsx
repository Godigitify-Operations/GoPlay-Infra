"use client";

import { Tabs } from "@base-ui/react/tabs";
import { type PointerEventHandler, useState } from "react";

import { routes } from "@/config/routes";
import { shellCopy } from "@/content/en/public-shell";

import { MenuGroups } from "./menu-groups";
import { MenuHelpCard } from "./menu-help-card";
import { MenuPromoCard } from "./menu-promo-card";
import type { MenuGroup, MenuLink, MenuPromo, MenuPromos } from "./types";

type MegaMenuProps = {
  id: string;
  productGroups: MenuGroup[];
  serviceGroups: MenuGroup[];
  promos: MenuPromos;
  onPointerEnter: PointerEventHandler;
  onPointerLeave: PointerEventHandler;
};

function MenuTab({
  value,
  title,
  count,
  text,
}: {
  value: string;
  title: string;
  count: string;
  text: string;
}) {
  return (
    <Tabs.Tab
      value={value}
      className="group relative flex cursor-pointer flex-col gap-1.5 border-l-2 border-transparent py-3 pr-3 pl-4 text-left transition-colors hover:border-[#CBD5E1] data-active:border-[#0B0F19]"
    >
      <span className="flex items-center justify-between gap-2">
        <span className="text-[16px] font-semibold text-[#475569] transition-colors group-hover:text-[#0B0F19] group-data-active:text-[#0B0F19]">
          {title}
        </span>
        <span className="rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-[11px] font-medium text-[#1E3A8A]">
          {count}
        </span>
      </span>
      <span className="text-[13px] leading-relaxed text-[#64748B]">
        {text}
      </span>
    </Tabs.Tab>
  );
}

function linkToPromo(link: MenuLink | null, fallback: MenuPromo): MenuPromo {
  if (!link?.image) return fallback;
  return {
    title: link.label,
    subtitle: link.summary,
    button: `Explore ${link.label}`,
    href: link.href,
    image: link.image,
  };
}

export function MegaMenu({
  id,
  productGroups,
  serviceGroups,
  promos,
  onPointerEnter,
  onPointerLeave,
}: MegaMenuProps) {
  const [hoveredLink, setHoveredLink] = useState<MenuLink | null>(null);
  const productCount = productGroups.reduce(
    (total, group) => total + group.links.length,
    0,
  );

  return (
    <Tabs.Root
      id={id}
      defaultValue="products"
      orientation="vertical"
      onValueChange={() => setHoveredLink(null)}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      className="animate-in fade-in-0 slide-in-from-top-1 absolute inset-x-6 top-full z-50 mx-auto mt-2.5 hidden max-h-[calc(100dvh-7.5rem)] max-w-[1220px] gap-8 overflow-y-auto rounded-2xl border border-black/[0.06] bg-white p-6 shadow-[0_24px_60px_-12px_rgba(11,15,25,0.16),0_4px_16px_-4px_rgba(11,15,25,0.06)] duration-150 lg:flex"
    >
      <div className="flex w-64 shrink-0 flex-col border-r border-[#E5E7EB] pr-6">
        <Tabs.List
          aria-label={shellCopy.productsAndServices}
          className="flex flex-col gap-5"
        >
          <MenuTab
            value="products"
            title={shellCopy.products}
            count={shellCopy.productCount(productCount)}
            text={shellCopy.productsText(productCount)}
          />
          <MenuTab
            value="services"
            title={shellCopy.services}
            count={shellCopy.groupCount(serviceGroups.length)}
            text={shellCopy.servicesText}
          />
        </Tabs.List>
        <MenuHelpCard />
      </div>

      <Tabs.Panel
        value="products"
        className="flex min-w-0 flex-1 gap-8 data-hidden:hidden"
      >
        <MenuGroups
          groups={productGroups}
          allLabel={shellCopy.allProducts(productCount)}
          allHref={routes.public.products}
          onHoverLink={setHoveredLink}
        />
        <MenuPromoCard {...linkToPromo(hoveredLink, promos.products)} />
      </Tabs.Panel>

      <Tabs.Panel
        value="services"
        className="flex min-w-0 flex-1 gap-8 data-hidden:hidden"
      >
        <MenuGroups
          groups={serviceGroups}
          allLabel={shellCopy.allServices}
          allHref={routes.public.services}
          onHoverLink={setHoveredLink}
        />
        <MenuPromoCard {...linkToPromo(hoveredLink, promos.services)} />
      </Tabs.Panel>
    </Tabs.Root>
  );
}
