"use client";

import Link from "next/link";
import { useState } from "react";
import { LuPlus, LuX } from "react-icons/lu";

import type { FooterColumnData } from "@/content/footer";
import { cn } from "@/lib/utils";

type FooterColumnsProps = {
  columns: readonly FooterColumnData[];
};

export function FooterColumns({ columns }: FooterColumnsProps) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <nav
      aria-label="Footer"
      className="contents lg:grid lg:grid-cols-5 lg:gap-6"
    >
      {columns.map((col) => {
        const isOpen = openId === col.id;
        const panelId = `footer-col-${col.id}`;

        return (
          <div
            key={col.id}
            data-ft="col"
            className="border-b border-white/10 lg:border-b-0"
          >
            {/* Mobile accordion toggle */}
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenId(isOpen ? null : col.id)}
              className="flex h-14 w-full cursor-pointer items-center justify-between text-left text-[16px] font-bold text-white lg:hidden"
            >
              <span>{col.title}</span>
              {isOpen ? (
                <LuX className="h-4.5 w-4.5 text-[#FFCC0D]" aria-hidden="true" />
              ) : (
                <LuPlus className="h-4.5 w-4.5 text-white/75" aria-hidden="true" />
              )}
            </button>

            {/* Desktop heading */}
            <h2 className="hidden text-[12px] font-bold tracking-[0.14em] text-[#7F93A8] uppercase lg:block">
              {col.title}
            </h2>

            {/* Links list */}
            <ul
              id={panelId}
              className={cn(
                "flex-col gap-3 pb-4 lg:mt-4 lg:flex lg:pb-0",
                isOpen ? "flex" : "hidden",
              )}
            >
              {col.links.map((link) => (
                <li key={`${col.id}-${link.label}`}>
                  <Link
                    href={link.href}
                    className="relative inline-block text-[15px] leading-[1.4] text-[#C9D4E0] transition-colors duration-200 hover:text-white after:absolute after:bottom-[-2px] after:left-0 after:h-[2px] after:w-full after:origin-left after:scale-x-0 after:bg-[#FFCC0D] after:transition-transform after:duration-350 after:ease-out hover:after:scale-x-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00A9E0]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
