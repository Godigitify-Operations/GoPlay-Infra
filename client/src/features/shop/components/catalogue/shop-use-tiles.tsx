import Image from "next/image";
import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";

import type { ShopUseTile } from "../../types";

type ShopUseTilesProps = {
  items: readonly ShopUseTile[];
};

export function ShopUseTiles({ items }: ShopUseTilesProps) {
  return (
    <section
      aria-labelledby="shop-by-use-heading"
      className="mx-auto max-w-[1440px] px-3 sm:px-4 lg:px-14"
    >
      <h2
        id="shop-by-use-heading"
        className="text-[24px] leading-[1.15] font-extrabold tracking-[-0.03em] text-[#1B9800] sm:text-[32px]"
      >
        Shop by use.{" "}
        <span className="font-semibold text-[#8A96A5]">
          Pick what you are buying for.
        </span>
      </h2>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {items.map((tile) => (
          <Link
            key={tile.href}
            href={tile.href}
            className="group/use relative flex h-[200px] flex-col justify-end overflow-hidden rounded-[20px] bg-[#142438] p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8] sm:h-[320px] sm:rounded-[24px] sm:p-6 lg:h-[360px]"
          >
            <Image
              src={tile.image}
              alt={tile.alt}
              fill
              sizes="(max-width: 640px) 48vw, (max-width: 1024px) 48vw, 330px"
              className="object-cover transition-transform duration-700 ease-out group-hover/use:scale-106"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0B1626]/90 via-[#0B1626]/35 to-transparent"
            />
            <div className="relative z-10">
              <p className="text-[16px] leading-tight font-extrabold text-white sm:text-[22px]">
                {tile.label}
              </p>
              <p className="mt-1 line-clamp-2 text-[12px] leading-snug text-white/85 sm:text-[13.5px]">
                {tile.line}
              </p>
              <span className="mt-2.5 inline-flex items-center gap-1 text-[12.5px] font-extrabold text-[#FFCC0D] transition-transform duration-300 group-hover/use:translate-x-1 sm:text-[13.5px]">
                <span>Shop now</span>
                <LuArrowRight aria-hidden className="size-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
