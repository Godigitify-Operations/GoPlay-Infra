import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";

import { routes } from "@/config/routes";
import { shellCopy } from "@/content/en/public-shell";

export function MenuHelpCard() {
  return (
    <div className="mt-auto flex flex-col gap-1.5 border-t border-[#E5E7EB] pt-5 text-sm">
      <p className="font-semibold text-[#0B0F19]">{shellCopy.helpTitle}</p>
      <p className="leading-relaxed text-[#64748B]">{shellCopy.helpText}</p>
      <Link
        href={routes.public.quote}
        className="group mt-2 inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#0033B8] px-4 text-[13.5px] font-bold text-white transition-colors hover:bg-[#002892]"
      >
        <span>Get a free quote</span>
        <LuArrowRight
          aria-hidden
          className="size-3.5 stroke-[2] transition-transform group-hover:translate-x-0.5"
        />
      </Link>
      <Link
        href={routes.public.contact}
        className="group mt-1 inline-flex items-center justify-center gap-1.5 text-[13px] font-semibold text-[#1E3A8A] transition-colors hover:text-[#0B0F19]"
      >
        <span>{shellCopy.helpLink}</span>
        <LuArrowRight
          aria-hidden
          className="size-3 stroke-[2] transition-transform group-hover:translate-x-0.5"
        />
      </Link>
    </div>
  );
}
