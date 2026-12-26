import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";

export function ShopStrip() {
  return (
    <div
      data-pb-shop
      className="mt-6 flex flex-col gap-4 rounded-[22px] border border-[#DBD7F4] bg-[#ECEAF9] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6"
    >
      <div>
        <h3 className="text-[18px] font-extrabold tracking-[-0.015em] text-[#142438] sm:text-[20px]">
          Buy T-shirts and trophies online
        </h3>
        <p className="mt-1 max-w-[600px] text-[13.5px] leading-[1.5] text-[#4A5B73] sm:text-[14.5px]">
          They are in the Shop. Sign in to order. Need custom prints or bulk
          orders? Ask for a quote.
        </p>
      </div>

      <Link
        href="/shop"
        className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-[#5A4FCF] px-6 text-[14px] font-bold text-white shadow-[0_8px_20px_rgba(90,79,207,0.28)] transition-colors hover:bg-[#493FB8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5A4FCF] focus-visible:ring-offset-2 sm:w-auto"
      >
        <span>Go to Shop</span>
        <LuArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
