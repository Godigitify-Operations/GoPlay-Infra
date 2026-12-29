"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { FaWhatsapp } from "react-icons/fa6";
import { LuArrowRight, LuPhone } from "react-icons/lu";

import { routes } from "@/config/routes";
import { siteContact } from "@/config/site";
import { mobileBarHiddenPrefixes } from "@/content/navbar";
import { cn } from "@/lib/utils";

type MobileActionBarProps = {
  phone: string;
};

function MobileActionBarInner({ phone }: MobileActionBarProps) {
  const pathname = usePathname() || "/";
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [formInView, setFormInView] = useState(false);

  const isHiddenRoute = mobileBarHiddenPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  // Hide while on-screen keyboard is open.
  useEffect(() => {
    if (isHiddenRoute || typeof window === "undefined") return;
    const vv = window.visualViewport;
    if (!vv) return;
    const onResize = () => {
      setKeyboardOpen(vv.height < window.innerHeight * 0.78);
    };
    vv.addEventListener("resize", onResize);
    return () => vv.removeEventListener("resize", onResize);
  }, [isHiddenRoute]);

  // Hide while any main-content form is in view.
  useEffect(() => {
    if (isHiddenRoute || typeof IntersectionObserver === "undefined") return;
    const forms = document.querySelectorAll("main form");
    const raf = requestAnimationFrame(() => {
      if (!forms.length) setFormInView(false);
    });
    if (!forms.length) {
      return () => cancelAnimationFrame(raf);
    }

    const visibleSet = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visibleSet.add(entry.target);
          else visibleSet.delete(entry.target);
        });
        setFormInView(visibleSet.size > 0);
      },
      { threshold: 0.2 },
    );
    forms.forEach((form) => io.observe(form));
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [isHiddenRoute, pathname]);

  if (isHiddenRoute) return null;

  const hidden = keyboardOpen || formInView;
  const telHref = `tel:${(phone || siteContact.phone).replace(/\s+/g, "")}`;
  const waDigits = siteContact.whatsapp.replace(/\D/g, "");
  const waHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(
    "Hi GoPlay, I want a quote for a sports ground.",
  )}`;

  return (
    <div
      aria-hidden={hidden}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t border-[#E3E9EF] bg-white/95 px-3 py-2.5 backdrop-blur-md transition-[transform,opacity] duration-250 lg:hidden",
        hidden
          ? "pointer-events-none translate-y-full opacity-0"
          : "translate-y-0 opacity-100",
      )}
    >
      <a
        href={telHref}
        tabIndex={hidden ? -1 : 0}
        aria-label="Call GoPlay Infra"
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-[#DCE3EA] bg-white text-[#142438]"
      >
        <LuPhone aria-hidden className="size-4.5" />
      </a>
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={hidden ? -1 : 0}
        aria-label="Chat on WhatsApp"
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-[#E8F5E3] text-[#1B9800]"
      >
        <FaWhatsapp aria-hidden className="size-5" />
      </a>
      <Link
        href={routes.public.quote}
        tabIndex={hidden ? -1 : 0}
        className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#0033B8] px-5 text-[14.5px] font-bold text-white"
      >
        <span>Get a free quote</span>
        <LuArrowRight aria-hidden className="size-4" />
      </Link>
    </div>
  );
}

export function MobileActionBar(props: MobileActionBarProps) {
  return (
    <Suspense fallback={null}>
      <MobileActionBarInner {...props} />
    </Suspense>
  );
}
