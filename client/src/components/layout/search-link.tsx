"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { LuSearch } from "react-icons/lu";

import { routes } from "@/config/routes";
import { shellCopy } from "@/content/en/public-shell";

export function SearchLink() {
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      const typing =
        target.isContentEditable ||
        ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
      if (
        event.key !== "/" ||
        typing ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
        return;
      }
      event.preventDefault();
      router.push(routes.public.search);
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [router]);

  return (
    <Link
      href={routes.public.search}
      aria-label={shellCopy.search}
      aria-keyshortcuts="/"
      className="flex size-10 items-center justify-center rounded-full text-[#0B0F19] transition-colors hover:bg-[#F4F5F7] lg:h-10 lg:w-52 lg:justify-between lg:rounded-lg lg:bg-[#F3F4F6] lg:px-3 lg:text-sm lg:text-[#64748B] lg:hover:bg-[#ECEEF1] lg:hover:text-[#0B0F19]"
    >
      <span className="flex items-center gap-2">
        <LuSearch aria-hidden className="size-[18px] stroke-[1.6]" />
        <span className="hidden lg:inline">{shellCopy.search}</span>
      </span>
      <kbd className="hidden rounded border border-black/10 bg-white/80 px-1.5 py-0.5 font-sans text-[11px] leading-none font-medium text-[#64748B] lg:inline">
        /
      </kbd>
    </Link>
  );
}
