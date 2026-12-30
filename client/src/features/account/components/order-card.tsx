"use client";

import Image from "next/image";
import Link from "next/link";

import { routes } from "@/config/routes";
import { DevTodoChip } from "@/components/shared/dev-todo-chip";
import { getCartLineId } from "@/lib/guest-cart";
import { formatInr } from "@/lib/shop-storage";
import { cn } from "@/lib/utils";

import type { AccountOrderRecord } from "../account-store";

type OrderCardProps = {
  order: AccountOrderRecord;
  onCancel?: (order: AccountOrderRecord) => void;
  onBuyAgain?: (order: AccountOrderRecord) => void;
  onViewRefund?: (order: AccountOrderRecord) => void;
  onInvoiceNotice?: (orderId: string) => void;
};

/** Shared order card used on Account home (/account) and My orders (/account/orders). */
export function OrderCard({
  order,
  onCancel,
  onBuyAgain,
  onViewRefund,
  onInvoiceNotice,
}: OrderCardProps) {
  const pillClasses =
    order.statusPillTone === "green"
      ? "bg-[#EEF9EB] text-[#146E00]"
      : order.statusPillTone === "grey"
        ? "bg-[#EEF2F6] text-[#4A5B73]"
        : "bg-[#EEF4FF] text-goplay-blue";

  const dotClasses =
    order.statusPillTone === "green"
      ? "bg-goplay-green"
      : order.statusPillTone === "grey"
        ? "bg-[#64748B]"
        : "bg-goplay-blue";

  const isOpen =
    order.lifecycle === "paid" ||
    order.lifecycle === "cod" ||
    order.lifecycle === "packed" ||
    order.lifecycle === "shipped";
  const isDelivered = order.lifecycle === "delivered";
  const isCancelled = order.lifecycle === "cancelled";

  return (
    <article
      aria-label={`Order ${order.id}`}
      className="overflow-hidden rounded-[20px] border border-[#E6ECF2] bg-white"
    >
      {/* Grey header row */}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-[#EDF1F5] bg-goplay-paper px-4 py-3 text-[12px] sm:px-5">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <div>
            <p className="text-[10px] font-bold tracking-[0.08em] text-[#64748B] uppercase">
              Order placed
            </p>
            <p className="font-extrabold text-goplay-ink">{order.placedLabel}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold tracking-[0.08em] text-[#64748B] uppercase">
              Total
            </p>
            <p className="font-extrabold text-goplay-ink tabular-nums">
              {formatInr(order.finalTotal)}
            </p>
          </div>
          <div className="hidden sm:block">
            <p className="text-[10px] font-bold tracking-[0.08em] text-[#64748B] uppercase">
              Ship to
            </p>
            <p className="font-extrabold text-goplay-ink">
              {order.address.placeName}
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-[10px] font-bold tracking-[0.08em] text-[#64748B] uppercase">
            Order
          </p>
          <p className="font-extrabold text-goplay-ink tabular-nums">
            {order.id}
          </p>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-col gap-5 p-4 sm:p-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-extrabold",
              pillClasses,
            )}
          >
            <span
              aria-hidden="true"
              className={cn("size-1.5 rounded-full", dotClasses)}
            />
            {order.statusPillText}
          </span>

          <p className="mt-2 text-[13.5px] text-[#4A5B73]">
            {order.statusNote}
            {order.statusNoteHasTodo && (
              <>
                {" "}
                <DevTodoChip label="TODO" />.
              </>
            )}
          </p>

          <ul className="mt-4 flex flex-col gap-3">
            {order.items.map((item) => {
              const detailParts: string[] = [];
              if (item.colour) detailParts.push(item.colour);
              if (item.personalisationRows?.length) {
                detailParts.push(
                  `${item.personalisationRows.length} named shirts`,
                );
              } else if (item.engravingText) {
                detailParts.push(
                  item.quantity > 1
                    ? `Qty ${item.quantity} · engraved`
                    : "Engraving",
                );
              } else {
                if (item.size) detailParts.push(item.size);
                detailParts.push(`Qty ${item.quantity}`);
              }

              return (
                <li key={getCartLineId(item)} className="flex items-center gap-3.5">
                  <Link
                    href={routes.public.shopItem(item.category, item.slug)}
                    style={{ backgroundColor: item.tint ?? "#F5F7FA" }}
                    className="relative size-[60px] shrink-0 overflow-hidden rounded-[14px] border border-[#EDF1F5]"
                  >
                    <Image
                      src={item.image || "/images/photos/trophy-cup.webp"}
                      alt={item.name}
                      fill
                      sizes="60px"
                      className="object-contain p-1.5"
                    />
                  </Link>
                  <div className="min-w-0">
                    <Link
                      href={routes.public.shopItem(item.category, item.slug)}
                      className="block truncate text-[14.5px] font-extrabold text-goplay-ink hover:text-goplay-blue"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-[12.5px] text-[#64748B]">
                      {detailParts.join(" · ")}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Actions: 2-column grid on mobile, vertical stack on desktop */}
        <div className="grid shrink-0 grid-cols-2 gap-2 lg:w-[204px] lg:grid-cols-1">
          {isOpen && (
            <>
              <Link
                href={routes.public.accountOrderDetail(order.id)}
                className="inline-flex h-10 items-center justify-center rounded-[12px] bg-goplay-ink px-4 text-[13px] font-extrabold text-white transition-colors hover:bg-goplay-blue"
              >
                Track order
              </Link>
              <button
                type="button"
                disabled={!order.canInvoice}
                onClick={() => onInvoiceNotice?.(order.id)}
                className={cn(
                  "inline-flex h-10 items-center justify-center rounded-[12px] border px-4 text-[13px] font-bold transition-colors",
                  order.canInvoice
                    ? "cursor-pointer border-[#DCE3EA] bg-white text-goplay-ink hover:border-goplay-ink"
                    : "cursor-not-allowed border-[#E6ECF2] bg-[#F8FAFC] text-[#8A96A5]",
                )}
              >
                {order.canInvoice
                  ? "Download invoice"
                  : "Invoice (after packing)"}
              </button>
              {order.canCancel && (
                <button
                  type="button"
                  onClick={() => onCancel?.(order)}
                  className="inline-flex h-10 cursor-pointer items-center justify-center rounded-[12px] border border-[#DCE3EA] bg-white px-4 text-[13px] font-bold text-goplay-ink hover:border-goplay-red hover:text-goplay-red"
                >
                  Cancel order
                </button>
              )}
            </>
          )}

          {isDelivered && (
            <>
              <button
                type="button"
                onClick={() => onBuyAgain?.(order)}
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-[12px] bg-goplay-ink px-4 text-[13px] font-extrabold text-white transition-colors hover:bg-goplay-blue"
              >
                Buy again
              </button>
              <button
                type="button"
                onClick={() => onInvoiceNotice?.(order.id)}
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-[12px] border border-[#DCE3EA] bg-white px-4 text-[13px] font-bold text-goplay-ink hover:border-goplay-ink"
              >
                Download invoice
              </button>
              {order.canReturn && (
                <Link
                  href={routes.public.accountOrderReturn(order.id)}
                  className="inline-flex h-10 items-center justify-center rounded-[12px] border border-[#DCE3EA] bg-white px-4 text-[13px] font-bold text-goplay-ink hover:border-goplay-ink"
                >
                  Return or replace
                </Link>
              )}
              {order.canReview && order.items[0] && (
                <Link
                  href={`${routes.public.shopItem(
                    order.items[0].category,
                    order.items[0].slug,
                  )}#reviews`}
                  className="inline-flex h-10 items-center justify-center rounded-[12px] border border-[#DCE3EA] bg-white px-4 text-[13px] font-bold text-goplay-ink hover:border-goplay-ink"
                >
                  Write a review
                </Link>
              )}
            </>
          )}

          {isCancelled && (
            <>
              <button
                type="button"
                onClick={() => onBuyAgain?.(order)}
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-[12px] bg-goplay-ink px-4 text-[13px] font-extrabold text-white transition-colors hover:bg-goplay-blue"
              >
                Buy again
              </button>
              <button
                type="button"
                onClick={() => onViewRefund?.(order)}
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-[12px] border border-[#DCE3EA] bg-white px-4 text-[13px] font-bold text-goplay-ink hover:border-goplay-ink"
              >
                View refund
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
