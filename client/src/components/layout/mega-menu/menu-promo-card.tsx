import Image from "next/image";
import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";

import type { MenuPromo } from "./types";

export function MenuPromoCard({
  badge,
  title,
  subtitle,
  button,
  href,
  image,
}: MenuPromo) {
  return (
    <Link
      href={href}
      className="group relative hidden w-[272px] shrink-0 flex-col justify-between overflow-hidden rounded-2xl bg-[#0B0F19] xl:flex"
    >
      <Image
        key={image}
        src={image}
        alt=""
        fill
        sizes="544px"
        className="animate-in fade-in-0 object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-[#0B0F19]/90 via-[#0B0F19]/30 to-transparent"
      />

      <div className="relative p-4">
        {badge && (
          <span className="inline-flex items-center rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.08em] text-[#0B0F19] uppercase backdrop-blur-sm">
            {badge}
          </span>
        )}
      </div>

      <div className="relative flex flex-col items-start gap-2.5 p-5 pt-16">
        <p className="text-[19px] leading-snug font-semibold tracking-[-0.015em] text-white">
          {title}
        </p>
        {subtitle && (
          <p className="text-[13px] leading-snug text-white/80">{subtitle}</p>
        )}
        <span className="mt-1 inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-[13px] font-semibold text-[#0B0F19] transition-colors group-hover:bg-[#F1F5F9]">
          <span>{button}</span>
          <LuArrowRight
            aria-hidden
            className="size-3.5 stroke-[2] transition-transform group-hover:translate-x-0.5"
          />
        </span>
      </div>
    </Link>
  );
}
