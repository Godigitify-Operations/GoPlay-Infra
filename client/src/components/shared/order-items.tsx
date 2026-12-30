"use client";

import Image from "next/image";

import { getCartLineId } from "@/lib/guest-cart";
import { formatInr } from "@/lib/shop-storage";
import type { PlacedOrder, PlacedOrderStatus } from "@/lib/shop-types";

import { DevTodoChip } from "./dev-todo-chip";

type OrderItemsProps = {
  order: PlacedOrder;
  status: PlacedOrderStatus;
};

/** Shared order items + totals summary reused by /order/[id] and /account/orders/[id]. */
export function OrderItems({ order, status }: OrderItemsProps) {
  const totalSavings = order.mrpDiscount + order.couponAmount;
  const totalLabel =
    status === "cod"
      ? "Pay on delivery"
      : status === "paid"
        ? "Paid"
        : "Order total";

  return (
    <div className="rounded-[22px] border border-[#E6ECF2] bg-white p-5 sm:p-6">
      <h2 className="text-[11.5px] font-extrabold tracking-[0.14em] text-[#64748B] uppercase">
        Items
      </h2>

      <ul className="mt-4 divide-y divide-[#EDF1F5]">
        {order.items.map((item) => {
          const detailParts: string[] = [];
          if (item.colour) detailParts.push(item.colour);
          if (item.personalisationRows?.length) {
            detailParts.push(
              `${item.personalisationRows.length} shirts with names`,
            );
            if (item.logoFileName) detailParts.push("logo");
          } else if (item.engravingText) {
            detailParts.push("Engraving");
          } else {
            if (item.size) detailParts.push(`Size ${item.size}`);
            detailParts.push(`Qty ${item.quantity}`);
          }

          return (
            <li
              key={getCartLineId(item)}
              className="flex items-center gap-3 py-3 first:pt-0"
            >
              <div
                style={{ backgroundColor: item.tint ?? "#F5F7FA" }}
                className="relative size-[48px] shrink-0 overflow-hidden rounded-[12px] border border-[#EDF1F5]"
              >
                <Image
                  src={item.image || "/images/photos/trophy-cup.webp"}
                  alt={item.name}
                  fill
                  sizes="48px"
                  className="object-contain p-1.5"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] font-extrabold text-goplay-ink">
                  {item.name}
                </p>
                <p className="mt-0.5 text-[12px] text-[#64748B]">
                  {detailParts.join(" · ")}
                </p>
              </div>
              <span className="shrink-0 text-[13.5px] font-extrabold text-goplay-ink tabular-nums">
                {formatInr(item.price * item.quantity)}
              </span>
            </li>
          );
        })}
      </ul>

      <dl className="mt-4 flex flex-col gap-2 border-t border-[#EDF1F5] pt-4 text-[13.5px]">
        <div className="flex items-center justify-between">
          <dt className="text-[#4A5B73]">Items ({order.totalQty})</dt>
          <dd className="font-semibold text-goplay-ink tabular-nums">
            {formatInr(order.itemsMrp)}
          </dd>
        </div>

        {totalSavings > 0 && (
          <div className="flex items-center justify-between">
            <dt className="text-[#4A5B73]">
              Discounts
              {order.couponCode ? ` and coupon ${order.couponCode}` : ""}
            </dt>
            <dd className="font-bold text-goplay-green tabular-nums">
              − {formatInr(totalSavings)}
            </dd>
          </div>
        )}

        <div className="flex items-center justify-between">
          <dt className="text-[#4A5B73]">Print, engraving, shipping</dt>
          <dd className="font-semibold text-[#4A5B73]">
            ₹— <DevTodoChip label="TODO" />
          </dd>
        </div>

        <div className="mt-1 flex items-baseline justify-between border-t border-dashed border-[#CBD5E1] pt-3.5">
          <dt className="text-[15.5px] font-extrabold text-goplay-ink">
            {totalLabel}
          </dt>
          <dd className="text-[26px] leading-none font-extrabold text-goplay-ink tabular-nums">
            {formatInr(order.finalTotal)}
          </dd>
        </div>
      </dl>
    </div>
  );
}
