import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";

import { DevTodoChip } from "./dev-todo-chip";

const BULK_SHIRTS = [
  { num: "07", bg: "#0033B8", ink: "#FFFFFF", size: "w-[58px] sm:w-[70px]" },
  { num: "10", bg: "#E6222E", ink: "#FFFFFF", size: "w-[62px] sm:w-[74px]" },
  { num: "18", bg: "#FFCC0D", ink: "#142438", size: "w-[74px] sm:w-[88px]" },
  { num: "23", bg: "#1B9800", ink: "#FFFFFF", size: "w-[62px] sm:w-[74px]" },
  { num: "45", bg: "#FFFFFF", ink: "#142438", size: "w-[58px] sm:w-[70px]" },
] as const;

export function BulkOrders() {
  return (
    <section
      id="bulk"
      aria-labelledby="bulk-orders-heading"
      className="mx-auto max-w-[1440px] scroll-mt-24 px-3 sm:px-4 lg:px-14"
    >
      <div
        className="group/bulk relative overflow-hidden rounded-[24px] bg-[#142438] px-6 py-9 text-white sm:rounded-[28px] sm:px-12 sm:py-12"
        style={{
          backgroundImage:
            "radial-gradient(circle at 76% 52%, rgba(0,51,184,0.42), transparent 52%)",
        }}
      >
        <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-[520px]">
            <p className="text-[11px] font-extrabold tracking-[0.14em] text-[#FFCC0D] uppercase">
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
                className="inline-flex h-[46px] items-center gap-2 rounded-full bg-[#FFCC0D] px-6 text-[14.5px] font-extrabold text-[#142438] transition-colors hover:bg-[#F2C000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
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
            className="flex w-full items-end justify-center gap-1.5 sm:gap-2 lg:w-auto lg:justify-end"
          >
            {BULK_SHIRTS.map((shirt, idx) => (
              <svg
                key={shirt.num}
                viewBox="0 0 100 102"
                fill="none"
                style={{ transitionDelay: `${idx * 55}ms` }}
                className={`shop-bulk-shirt ${shirt.size} h-auto shrink-0 drop-shadow-[0_14px_24px_rgba(0,0,0,0.35)]`}
              >
                <path
                  d="M28 12L8 25L15 48L27 42V92C27 95 29.5 97 32 97H68C70.5 97 73 95 73 92V42L85 48L92 25L72 12L61 10C58.5 15 54.5 18 50 18C45.5 18 41.5 15 39 10L28 12Z"
                  fill={shirt.bg}
                />
                <text
                  x="50"
                  y="66"
                  textAnchor="middle"
                  fill={shirt.ink}
                  fontSize="29"
                  fontWeight="800"
                  letterSpacing="-1"
                >
                  {shirt.num}
                </text>
              </svg>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
