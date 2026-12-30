"use client";

import Image from "next/image";
import Link from "next/link";
import { LuCheck, LuMessageCircle, LuShieldCheck } from "react-icons/lu";

import { routes } from "@/config/routes";
import { formatInr } from "@/lib/shop-storage";

import { getCartLineId } from "../../cart-store";
import type { CartEntry } from "../../types";
import { DevSampleText } from "@/components/shared/dev-sample-text";
import { DevTodoChip } from "@/components/shared/dev-todo-chip";

type OrderSummaryProps = {
  items: readonly CartEntry[];
  totalQty: number;
  itemsMrp: number;
  mrpDiscount: number;
  couponCode?: string | null;
  couponAmount?: number;
  hasPersonalised: boolean;
  addressDone: boolean;
  codSelected: boolean;
  finalTotal: number;
  priceChangeNotice?: string | null;
  shippingPendingLabel?: "After address" | "—";
};

export function OrderSummary({
  items,
  totalQty,
  itemsMrp,
  mrpDiscount,
  couponCode,
  couponAmount = 0,
  hasPersonalised,
  addressDone,
  codSelected,
  finalTotal,
  priceChangeNotice,
  shippingPendingLabel,
}: OrderSummaryProps) {
  const totalSavings = mrpDiscount + couponAmount;
  return (
    <div className="rounded-[24px] border border-[#E6ECF2] bg-white p-5 sm:p-6">
      <h2 className="text-[18px] font-extrabold text-goplay-ink">
        Order summary
      </h2>

      {priceChangeNotice && (
        <div className="mt-3 rounded-[12px] bg-[#FFF8DB] px-3 py-2 text-[12px] leading-snug text-[#6B4F00]">
          {priceChangeNotice}{" "}
          <Link href={routes.public.cart} className="font-bold underline">
            Review cart
          </Link>
        </div>
      )}

      {/* Item rows */}
      <ul className="mt-4 flex flex-col gap-3 border-b border-[#EDF1F5] pb-4">
        {items.map((item) => {
          const lineId = getCartLineId(item);
          return (
            <li key={lineId} className="flex items-center gap-3">
              <div
                style={{ backgroundColor: item.tint ?? "#F5F7FA" }}
                className="relative size-[52px] shrink-0 rounded-[12px] border border-[#EDF1F5]"
              >
                <Image
                  src={item.image || "/images/photos/trophy-cup.webp"}
                  alt={item.name}
                  fill
                  sizes="52px"
                  className="rounded-[12px] object-contain p-1.5"
                />
                <span
                  aria-label={`Quantity ${item.quantity}`}
                  className="absolute -top-1.5 -right-1.5 flex h-[20px] min-w-[20px] items-center justify-center rounded-full bg-goplay-ink px-1 text-[10px] font-extrabold text-white tabular-nums"
                >
                  {item.quantity}
                </span>
              </div>
              <p className="min-w-0 flex-1 truncate text-[13.5px] font-bold text-goplay-ink">
                {item.name}
              </p>
              <span className="shrink-0 text-[13.5px] font-extrabold text-goplay-ink tabular-nums">
                {formatInr(item.price * item.quantity)}
              </span>
            </li>
          );
        })}
      </ul>

      {/* Price rows */}
      <dl className="mt-4 flex flex-col gap-2.5 text-[13.5px]">
        <div className="flex items-center justify-between">
          <dt className="text-[#4A5B73]">Items ({totalQty})</dt>
          <dd className="font-semibold text-goplay-ink tabular-nums">
            {formatInr(itemsMrp)}
          </dd>
        </div>

        {mrpDiscount > 0 && (
          <div className="flex items-center justify-between">
            <dt className="text-[#4A5B73]">Discount on MRP</dt>
            <dd className="font-bold text-goplay-green tabular-nums">
              − {formatInr(mrpDiscount)}
            </dd>
          </div>
        )}

        {hasPersonalised && (
          <div className="flex items-center justify-between">
            <dt className="text-[#4A5B73]">Print and engraving</dt>
            <dd className="font-semibold text-[#4A5B73]">
              ₹— <DevTodoChip label="TODO" />
            </dd>
          </div>
        )}

        {couponCode && couponAmount > 0 && (
          <div className="flex items-center justify-between">
            <dt className="text-[#4A5B73]">
              Coupon {couponCode}{" "}
              <Link
                href={routes.public.cart}
                className="ml-1 text-[12px] font-bold text-goplay-blue hover:underline"
              >
                Change
              </Link>
            </dt>
            <dd className="font-bold text-goplay-green tabular-nums">
              − {formatInr(couponAmount)}
            </dd>
          </div>
        )}

        <div className="flex items-center justify-between">
          <dt className="text-[#4A5B73]">Shipping</dt>
          <dd className="font-semibold text-goplay-ink">
            {shippingPendingLabel === "—" ? (
              <>
                ₹— <DevTodoChip label="TODO" />
              </>
            ) : addressDone ? (
              <>
                ₹— <DevTodoChip label="TODO" />
              </>
            ) : (
              <>
                After address <DevTodoChip label="TODO" />
              </>
            )}
          </dd>
        </div>

        {codSelected && (
          <div className="co-step-in flex items-center justify-between">
            <dt className="text-[#4A5B73]">Cash on delivery fee</dt>
            <dd className="font-semibold text-[#4A5B73]">
              ₹— <DevTodoChip label="TODO" />
            </dd>
          </div>
        )}

        <div className="mt-1 flex items-baseline justify-between border-t border-dashed border-[#CBD5E1] pt-3.5">
          <dt className="text-[16px] font-extrabold text-goplay-ink">To pay</dt>
          <dd className="text-[28px] leading-none font-extrabold text-goplay-ink tabular-nums">
            {formatInr(finalTotal)}
          </dd>
        </div>
      </dl>

      <p className="mt-1 text-right text-[11.5px] text-[#64748B]">
        Incl. of all taxes <DevTodoChip label="TODO GST" />
        <DevSampleText> · sample prices</DevSampleText>
      </p>

      {totalSavings > 0 && (
        <p className="mt-3 rounded-[10px] bg-[#EEF9EB] px-3 py-2 text-center text-[12.5px] font-bold text-[#146E00] tabular-nums">
          You save {formatInr(totalSavings)} on this order
        </p>
      )}

      {/* Trust lines */}
      <ul className="mt-5 flex flex-col gap-2.5 border-t border-[#EDF1F5] pt-4 text-[12.5px] text-[#4A5B73]">
        <li className="flex items-start gap-2">
          <LuShieldCheck
            aria-hidden
            className="mt-0.5 size-4 shrink-0 text-goplay-green"
          />
          <span>
            Secure payment. Card details never touch our servers.
          </span>
        </li>
        <li className="flex items-start gap-2">
          <LuCheck
            aria-hidden
            className="mt-0.5 size-4 shrink-0 text-goplay-green"
          />
          <span>
            GST invoice on request <DevTodoChip label="TODO" />
          </span>
        </li>
        <li className="flex items-start gap-2">
          <LuMessageCircle
            aria-hidden
            className="mt-0.5 size-4 shrink-0 text-goplay-green"
          />
          <span>
            Help:{" "}
            <Link
              href={routes.public.contact}
              className="font-bold text-goplay-blue hover:underline"
            >
              Chat on WhatsApp
            </Link>{" "}
            <DevTodoChip label="TODO number" />
          </span>
        </li>
      </ul>
    </div>
  );
}
