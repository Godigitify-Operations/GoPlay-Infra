import Image from "next/image";
import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";

import { routes } from "@/config/routes";

import type { ShopTypeArch } from "../../types";

type CategoryCardsProps = {
  items: readonly ShopTypeArch[];
};

export function CategoryCards({ items }: CategoryCardsProps) {
  return (
    <section
      aria-labelledby="shop-by-type-heading"
      className="mx-auto max-w-[1440px] px-3 sm:px-4 lg:px-14"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="shop-by-type-heading"
            className="text-[24px] leading-[1.15] font-extrabold tracking-[-0.03em] text-[#142438] sm:text-[32px]"
          >
            Shop by type.{" "}
            <span className="font-semibold text-[#8A96A5]">
              Ten things schools and teams buy most.
            </span>
          </h2>
        </div>

        <Link
          href={routes.public.shopCategory("all")}
          className="inline-flex shrink-0 items-center gap-1 text-[13.5px] font-bold text-[#0033B8] hover:underline"
        >
          <span>All products</span>
          <LuArrowRight aria-hidden className="size-3.5" />
        </Link>
      </div>

      <div className="mt-5 flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none] sm:gap-4 lg:grid lg:grid-cols-10 lg:overflow-visible [&::-webkit-scrollbar]:hidden">
        {items.map((arch) => (
          <Link
            key={arch.typeSlug}
            href={`${routes.public.shopCategory(arch.category)}?type=${encodeURIComponent(arch.typeSlug)}`}
            className="group/arch flex shrink-0 flex-col items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0033B8]"
          >
            <span
              style={{ backgroundColor: arch.tint }}
              className="relative flex h-[94px] w-[84px] items-end justify-center overflow-visible rounded-t-[48px] rounded-b-[14px] border border-black/[0.04] transition-shadow duration-300 group-hover/arch:shadow-[0_14px_26px_-14px_rgba(20,36,56,0.28)] sm:h-[124px] sm:w-[112px] sm:rounded-t-[56px] sm:rounded-b-[16px]"
            >
              <span className="relative h-[78%] w-[78%] transition-transform duration-350 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/arch:-translate-y-2.5 group-hover/arch:scale-106">
                <Image
                  src={arch.image}
                  alt=""
                  fill
                  sizes="100px"
                  className="object-contain object-bottom pb-2"
                />
              </span>
            </span>
            <span className="text-center text-[12.5px] font-bold text-[#142438] group-hover/arch:text-[#0033B8] sm:text-[13px]">
              {arch.label}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
