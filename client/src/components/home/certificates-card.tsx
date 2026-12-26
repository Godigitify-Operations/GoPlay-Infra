"use client";

import Link from "next/link";
import { LuArrowRight, LuShieldCheck } from "react-icons/lu";

import { whyGoplay } from "@/content/home";

import { BentoCard } from "../shared/across-india/bento-card";

function CertSheet({
  name,
  variant,
}: {
  name: string;
  variant: "left" | "mid" | "right";
}) {
  const positionClass =
    variant === "left"
      ? "z-10 -translate-x-[44px] translate-y-[10px] -rotate-[9deg] lg:group-hover:-translate-x-[60px] lg:group-hover:-rotate-[13deg]"
      : variant === "right"
        ? "z-10 translate-x-[44px] translate-y-[10px] rotate-[9deg] text-right lg:group-hover:translate-x-[60px] lg:group-hover:rotate-[13deg]"
        : "z-20 -translate-y-[8px] lg:group-hover:-translate-y-[16px]";

  return (
    <div
      data-sheet={variant}
      className={`absolute flex h-[126px] w-[96px] flex-col justify-between rounded-[9px] border border-[#DDE6EB] bg-white p-2.5 shadow-[0_10px_20px_rgba(20,36,56,0.12)] transition-transform duration-500 ease-out will-change-transform ${positionClass}`}
    >
      <div>
        <p className="text-[6.5px] font-bold tracking-[0.12em] text-[#3A5B74] uppercase">
          Test certificate
        </p>
        <p className="mt-1 text-[12px] leading-tight font-bold text-[#142438]">
          {name}
        </p>
        <div className="mt-2 space-y-1">
          <span className="block h-1 w-full rounded-full bg-[#E9EFF6]" />
          <span className="block h-1 w-5/6 rounded-full bg-[#E9EFF6]" />
          <span className="block h-1 w-4/5 rounded-full bg-[#E9EFF6]" />
        </div>
      </div>

      <div className="flex items-end justify-between">
        <span className="block h-[2px] w-8 rounded-full bg-[#142438]/60" />
        <span className="grid size-5 place-items-center rounded-full bg-[#EEF3FF] ring-1 ring-[#0033B8]/30">
          <LuShieldCheck className="size-3 text-[#0033B8]" />
        </span>
      </div>
    </div>
  );
}

export function CertificatesCard() {
  const { certificates } = whyGoplay;

  return (
    <BentoCard className="group h-[290px] md:col-span-3 md:h-[295px] lg:col-span-3 lg:h-[285px]">
      {/* Decorative fanned sheets */}
      <div
        aria-hidden="true"
        className="relative flex h-[132px] w-full items-center justify-center"
      >
        <CertSheet name={certificates.sheets[0]} variant="left" />
        <CertSheet name={certificates.sheets[2]} variant="right" />
        <CertSheet name={certificates.sheets[1]} variant="mid" />
      </div>

      <div className="mt-auto">
        <h3 className="text-[19px] leading-snug font-semibold tracking-[-0.02em] text-[#142438]">
          {certificates.title}
        </h3>
        <p className="mt-1 text-[13px] leading-[1.45] text-[#3A5B74]">
          {certificates.text}
        </p>

        <Link
          href={certificates.href}
          className="group/link mt-3 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#0033B8] hover:underline"
        >
          <span>View certificates</span>
          <LuArrowRight
            aria-hidden
            className="size-4 transition-transform duration-200 group-hover/link:translate-x-1"
          />
        </Link>
      </div>
    </BentoCard>
  );
}
