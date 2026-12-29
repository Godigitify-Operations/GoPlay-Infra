import Link from "next/link";
import { LuArrowLeft } from "react-icons/lu";

import { routes } from "@/config/routes";

export default function ShopProductNotFound() {
  return (
    <div className="mx-auto flex min-h-[55vh] max-w-[520px] flex-col items-center justify-center px-6 py-20 text-center">
      <p className="text-[12px] font-extrabold tracking-[0.16em] text-[#0033B8] uppercase">
        GoPlay Shop
      </p>
      <h1 className="mt-2 text-[32px] font-extrabold tracking-[-0.03em] text-[#142438]">
        This product isn&apos;t available
      </h1>
      <p className="mt-2 text-[15px] leading-relaxed text-[#4A5B73]">
        It may have moved or been discontinued. Browse our full collection in
        the Shop.
      </p>
      <Link
        href={routes.public.shop}
        className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-[#142438] px-6 text-[14px] font-bold text-white transition-colors hover:bg-[#0033B8]"
      >
        <LuArrowLeft aria-hidden className="size-4" />
        <span>Back to Shop</span>
      </Link>
    </div>
  );
}
