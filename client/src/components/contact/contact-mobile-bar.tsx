"use client";

import { FaWhatsapp } from "react-icons/fa6";
import { LuMessageSquare, LuPhone } from "react-icons/lu";

import { cn } from "@/lib/utils";

type ContactMobileBarProps = {
  visible: boolean;
  phoneHref: string;
  waHref: string;
  onMessageClick: () => void;
};

export function ContactMobileBar({
  visible,
  phoneHref,
  waHref,
  onMessageClick,
}: ContactMobileBarProps) {
  return (
    <div
      aria-hidden={!visible}
      className={cn(
        "fixed inset-x-3 bottom-3 z-40 flex items-center gap-2 rounded-full border border-[#E0E6EC] bg-white/94 p-1.5 shadow-[0_14px_34px_rgba(11,22,38,0.18)] backdrop-blur-md transition-[transform,opacity] duration-350 ease-out lg:hidden",
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-[140%] opacity-0",
      )}
    >
      <a
        href={phoneHref}
        tabIndex={visible ? 0 : -1}
        className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full text-[13.5px] font-bold text-[#142438]"
      >
        <LuPhone aria-hidden className="size-4" />
        <span>Call</span>
      </a>
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={visible ? 0 : -1}
        className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full text-[13.5px] font-bold text-[#1B9800]"
      >
        <FaWhatsapp aria-hidden className="size-4" />
        <span>WhatsApp</span>
      </a>
      <button
        type="button"
        tabIndex={visible ? 0 : -1}
        onClick={onMessageClick}
        className="inline-flex h-11 flex-[1.2] cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#FFCC0D] px-4 text-[13.5px] font-bold text-[#142438]"
      >
        <LuMessageSquare aria-hidden className="size-4" />
        <span>Message</span>
      </button>
    </div>
  );
}
