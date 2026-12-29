import Image from "next/image";
import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";

import { DevTodoChip } from "@/components/shared/dev-todo-chip";

const BULK_SHIRTS = [
  {
    num: "07",
    src: "/images/shop/tshirt-blue.webp",
    alt: "Royal blue team jersey",
    tint: "#EEF3FD",
    size: "h-[88px] w-[72px] sm:h-[112px] sm:w-[90px]",
    rotate: "-rotate-6",
    z: "z-10",
  },
  {
    num: "10",
    src: "/images/shop/tshirt-red.webp",
    alt: "Red match jersey",
    tint: "#FDECEC",
    size: "h-[98px] w-[80px] sm:h-[126px] sm:w-[100px]",
    rotate: "-rotate-3",
    z: "z-20",
  },
  {
    num: "18",
    src: "/images/shop/tshirt-yellow.webp",
    alt: "Yellow sports jersey",
    tint: "#FFF6D6",
    size: "h-[112px] w-[92px] sm:h-[146px] sm:w-[116px]",
    rotate: "rotate-0",
    z: "z-30",
  },
  {
    num: "23",
    src: "/images/shop/tshirt-green.webp",
    alt: "Green training tee",
    tint: "#E8F6E6",
    size: "h-[98px] w-[80px] sm:h-[126px] sm:w-[100px]",
    rotate: "rotate-3",
    z: "z-20",
  },
  {
    num: "45",
    src: "/images/shop/tshirt-white-polo.webp",
    alt: "White school polo",
    tint: "#F0F4F8",
    size: "h-[88px] w-[72px] sm:h-[112px] sm:w-[90px]",
    rotate: "rotate-6",
    z: "z-10",
  },
] as const;

export function BulkOrders() {
  return (
    <section
      id="bulk"
      aria-labelledby="bulk-orders-heading"
      className="mx-auto max-w-[1440px] scroll-mt-24 px-3 sm:px-4 lg:px-14"
    >
      <div
        className="group/bulk relative overflow-hidden rounded-[24px] bg-goplay-ink px-6 py-9 text-white sm:rounded-[28px] sm:px-12 sm:py-12"
        style={{
          backgroundImage:
            "radial-gradient(circle at 76% 52%, rgba(0,51,184,0.42), transparent 52%)",
        }}
      >
        <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-[520px]">
            <p className="text-[11px] font-extrabold tracking-[0.14em] text-goplay-yellow uppercase">
              Bulk orders
            </p>
            <h2
              id="bulk-orders-heading"
              className="mt-2 text-[28px] leading-[1.08] font-extrabold tracking-[-0.03em] sm:text-[40px]"
            >
              Ordering for a whole school or team?
            </h2>
            <p className="mt-3 text-[15px] leading-[1.6] text-white/80 sm:text-[16px]">
              Kits, medals and classroom furniture in one quote, with printing
              and delivery included.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link
                href="/contact?type=bulk-merch"
                className="inline-flex h-[46px] items-center gap-2 rounded-full bg-goplay-yellow px-6 text-[14.5px] font-extrabold text-goplay-ink transition-colors hover:bg-[#F2C000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>Get a bulk quote</span>
                <LuArrowRight aria-hidden className="size-4" />
              </Link>

              <p className="text-[12.5px] text-white/65">
                Minimum order <DevTodoChip label="TODO qty" />
              </p>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="flex w-full items-end justify-center -space-x-2 py-2 sm:-space-x-1.5 lg:w-auto lg:justify-end"
          >
            {BULK_SHIRTS.map((shirt, idx) => (
              <div
                key={shirt.num}
                style={{
                  backgroundColor: shirt.tint,
                  transitionDelay: `${idx * 55}ms`,
                }}
                className={`shop-bulk-shirt relative shrink-0 overflow-hidden rounded-[16px] border-2 border-white/85 shadow-[0_16px_30px_rgba(0,0,0,0.42)] ${shirt.size} ${shirt.rotate} ${shirt.z}`}
              >
                <Image
                  src={shirt.src}
                  alt={shirt.alt}
                  fill
                  sizes="(max-width: 640px) 96px, 120px"
                  className="object-cover"
                />
                <span className="absolute right-1.5 bottom-1.5 rounded-full bg-goplay-ink/90 px-1.5 py-0.5 text-[10px] leading-none font-extrabold text-goplay-yellow tabular-nums shadow-sm sm:text-[11px]">
                  {shirt.num}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
