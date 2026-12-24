"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  LuArrowRight,
  LuChevronDown,
  LuChevronRight,
  LuSearch,
  LuShoppingCart,
  LuUser,
  LuX,
} from "react-icons/lu";

import { routes } from "@/config/routes";
import { shellCopy } from "@/content/en/public-shell";
import { cn } from "@/lib/utils";

import type { MenuGroup } from "./mega-menu/types";

type MobileNavProps = {
  id: string;
  productGroups: MenuGroup[];
  serviceGroups: MenuGroup[];
  phone: string;
  email: string;
  cartCount?: number;
  onClose: () => void;
};

const dotColors = [
  "bg-[#10B981]",
  "bg-[#3B82F6]",
  "bg-[#EF4444]",
  "bg-[#F59E0B]",
  "bg-[#4F46E5]",
];

function AccordionSection({
  group,
  dotClass,
  defaultOpen,
}: {
  group: MenuGroup;
  dotClass: string;
  defaultOpen: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-[#E5E7EB]">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full cursor-pointer items-center justify-between py-4 text-left"
      >
        <span className="flex items-center gap-2.5">
          <span
            aria-hidden
            className={cn("size-2 shrink-0 rounded-full", dotClass)}
          />
          <span className="text-[16px] font-semibold text-[#0B0F19]">
            {group.name}
          </span>
        </span>
        <span className="flex items-center gap-2.5 text-[#64748B]">
          <span className="text-[13px] font-medium tabular-nums">
            {group.links.length}
          </span>
          <LuChevronDown
            aria-hidden
            className={cn(
              "size-4 stroke-[1.8] transition-transform duration-200",
              open && "rotate-180",
            )}
          />
        </span>
      </button>

      <div
        className={cn(
          "grid transition-[grid-template-rows] duration-200 ease-out",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="overflow-hidden">
          <ul className="grid grid-cols-2 gap-x-6 pb-4">
            {group.links.map((link) => (
              <li
                key={link.href}
                className="border-b border-[#F1F5F9] last:border-b-0 [&:nth-last-child(2)]:border-b-0"
              >
                <Link
                  href={link.href}
                  className="flex items-center justify-between py-2.5 text-[14px] font-normal text-[#1E293B] transition-colors hover:text-[#0B0F19]"
                >
                  <span className="truncate pr-2">{link.label}</span>
                  <LuChevronRight
                    aria-hidden
                    className="size-3.5 shrink-0 stroke-[1.6] text-[#CBD5E1]"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function MobileNav({
  id,
  productGroups,
  serviceGroups,
  cartCount = 2,
  onClose,
}: MobileNavProps) {
  const [tab, setTab] = useState<"products" | "services">("products");

  const productCount = productGroups.reduce(
    (total, group) => total + group.links.length,
    0,
  );
  const activeGroups = tab === "products" ? productGroups : serviceGroups;

  return (
    <div
      id={id}
      role="dialog"
      aria-modal="true"
      aria-label={shellCopy.productsAndServices}
      className="fixed inset-0 z-50 flex flex-col bg-white lg:hidden"
    >
      {/* Sticky header */}
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-[#E5E7EB] bg-white px-4">
        <Link href={routes.home} onClick={onClose} className="shrink-0">
          <Image
            src="/images/logo.png"
            alt={shellCopy.logoAlt}
            width={480}
            height={343}
            loading="eager"
            sizes="64px"
            className="h-9 w-auto"
          />
        </Link>

        <Link
          href={routes.public.search}
          onClick={onClose}
          className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg bg-[#F3F4F6] px-3 text-[14px] text-[#64748B]"
        >
          <LuSearch aria-hidden className="size-4 shrink-0 stroke-[1.6]" />
          <span className="truncate">{shellCopy.searchProductsPlaceholder}</span>
        </Link>

        <Link
          href={routes.public.cart}
          onClick={onClose}
          aria-label={`${shellCopy.cart} (${cartCount})`}
          className="relative flex size-10 shrink-0 items-center justify-center rounded-full text-[#0B0F19]"
        >
          <LuShoppingCart aria-hidden className="size-[19px] stroke-[1.6]" />
          {cartCount > 0 && (
            <span className="absolute top-1 right-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#0B0F19] px-1 text-[10px] leading-none font-semibold text-white">
              {cartCount}
            </span>
          )}
        </Link>

        <button
          type="button"
          onClick={onClose}
          aria-label={shellCopy.closeMenu}
          className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] text-[#0B0F19] transition-colors hover:bg-[#F4F5F7]"
        >
          <LuX aria-hidden className="size-[18px] stroke-[1.7]" />
        </button>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-5 pt-5 pb-8">
        <p className="text-[11px] font-semibold tracking-[0.08em] text-[#64748B] uppercase">
          {shellCopy.productsAndServices}
        </p>

        {/* Clean underline tabs */}
        <div
          role="tablist"
          aria-label={shellCopy.productsAndServices}
          className="mt-3 grid grid-cols-2 border-b border-[#E5E7EB]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "products"}
            onClick={() => setTab("products")}
            className={cn(
              "relative cursor-pointer py-3 text-center text-[15px] transition-colors",
              tab === "products"
                ? "font-semibold text-[#0B0F19] after:absolute after:inset-x-0 after:bottom-[-1px] after:h-[2px] after:bg-[#0B0F19]"
                : "font-medium text-[#64748B]",
            )}
          >
            {shellCopy.products} ({productCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "services"}
            onClick={() => setTab("services")}
            className={cn(
              "relative cursor-pointer py-3 text-center text-[15px] transition-colors",
              tab === "services"
                ? "font-semibold text-[#0B0F19] after:absolute after:inset-x-0 after:bottom-[-1px] after:h-[2px] after:bg-[#0B0F19]"
                : "font-medium text-[#64748B]",
            )}
          >
            {shellCopy.services}
          </button>
        </div>

        {/* Accordion sections */}
        <div key={tab} className="mt-1">
          {activeGroups.map((group, index) => (
            <AccordionSection
              key={group.name}
              group={group}
              dotClass={dotColors[index % dotColors.length]}
              defaultOpen={index === 0}
            />
          ))}
        </div>
      </div>

      {/* Sticky footer */}
      <div className="flex shrink-0 items-center justify-between gap-4 border-t border-[#E5E7EB] bg-white px-5 py-3.5 shadow-[0_-8px_24px_-12px_rgba(11,15,25,0.12)]">
        <Link
          href={routes.public.login}
          onClick={onClose}
          className="inline-flex items-center gap-2 py-2 text-[15px] font-medium text-[#0B0F19]"
        >
          <LuUser aria-hidden className="size-[18px] stroke-[1.7]" />
          <span>{shellCopy.login}</span>
        </Link>

        <Link
          href={routes.public.quote}
          onClick={onClose}
          className="inline-flex h-12 flex-1 max-w-[210px] items-center justify-center gap-2 rounded-full bg-[#0B0F19] px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#1E293B]"
        >
          <span>{shellCopy.getQuote}</span>
          <LuArrowRight aria-hidden className="size-4 stroke-[2]" />
        </Link>
      </div>
    </div>
  );
}
