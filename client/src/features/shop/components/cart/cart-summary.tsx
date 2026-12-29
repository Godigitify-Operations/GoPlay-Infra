"use client";

import Link from "next/link";
import { useState } from "react";
import {
  LuArrowRight,
  LuCheck,
  LuChevronRight,
  LuCreditCard,
  LuFileText,
  LuLock,
  LuRotateCcw,
  LuShieldCheck,
  LuTag,
  LuX,
} from "react-icons/lu";

import { routes } from "@/config/routes";
import { formatInr } from "@/lib/shop-storage";
import { cn } from "@/lib/utils";

import type { PublicCoupon } from "../../types";
import { DevTodoChip } from "../catalogue/dev-todo-chip";

type CartSummaryProps = {
  totalQty: number;
  itemsMrp: number;
  mrpDiscount: number;
  subtotal: number;
  appliedCoupon: { code: string; amount: number } | null;
  couponError: string | null;
  couponShake: boolean;
  publicCoupons: readonly PublicCoupon[];
  onApplyCoupon: (code: string) => void;
  onRemoveCoupon: () => void;
  hasPersonalised: boolean;
  checkoutBlockReason: string | null;
};

export function CartSummary({
  totalQty,
  itemsMrp,
  mrpDiscount,
  subtotal,
  appliedCoupon,
  couponError,
  couponShake,
  publicCoupons,
  onApplyCoupon,
  onRemoveCoupon,
  hasPersonalised,
  checkoutBlockReason,
}: CartSummaryProps) {
  const [couponInput, setCouponInput] = useState("");
  const [couponsOpen, setCouponsOpen] = useState(false);

  const couponAmount = appliedCoupon?.amount ?? 0;
  const finalTotal = Math.max(0, subtotal - couponAmount);
  const totalSavings = mrpDiscount + couponAmount;

  function handleApply(e: React.FormEvent) {
    e.preventDefault();
    onApplyCoupon(couponInput.trim().toUpperCase());
  }

  return (
    <div className="flex flex-col gap-4 lg:sticky lg:top-[84px] lg:self-start">
      <div className="rounded-[24px] border border-[#E6ECF2] bg-white p-5 sm:p-6">
        {/* Coupon */}
        <div>
          <h3 className="text-[16px] font-extrabold text-[#142438]">Coupon</h3>

          {appliedCoupon ? (
            <div className="cart-chip-pop mt-3 flex items-center justify-between gap-2 rounded-[14px] border border-[#BEE3B5] bg-[#EEF9EB] px-3.5 py-2.5 text-[13px] font-bold text-[#146E00]">
              <span className="inline-flex items-center gap-1.5">
                <LuCheck aria-hidden className="size-4" strokeWidth={2.5} />
                {appliedCoupon.code} applied · you save{" "}
                {formatInr(appliedCoupon.amount)}
              </span>
              <button
                type="button"
                aria-label={`Remove coupon ${appliedCoupon.code}`}
                onClick={() => {
                  onRemoveCoupon();
                  setCouponInput("");
                }}
                className="cursor-pointer rounded-full p-1 text-[#146E00] hover:bg-black/6"
              >
                <LuX aria-hidden className="size-3.5" />
              </button>
            </div>
          ) : (
            <form onSubmit={handleApply} className="mt-3 flex gap-2">
              <label
                className={cn(
                  "flex h-11 flex-1 items-center gap-2 rounded-[12px] border bg-white px-3 focus-within:border-[#0033B8]",
                  couponError ? "border-[#E6222E]" : "border-[#DCE3EA]",
                  couponShake && "pdp-shake",
                )}
              >
                <LuTag aria-hidden className="size-4 text-[#8A96A5]" />
                <input
                  type="text"
                  aria-label="Enter coupon code"
                  aria-describedby={couponError ? "coupon-error-msg" : undefined}
                  placeholder="Enter coupon code"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  className="w-full bg-transparent text-[13.5px] font-bold text-[#142438] uppercase outline-none placeholder:font-medium placeholder:normal-case placeholder:text-[#8A96A5]"
                />
              </label>
              <button
                type="submit"
                className="inline-flex h-11 cursor-pointer items-center rounded-[12px] bg-[#142438] px-5 text-[13.5px] font-bold text-white hover:bg-[#0033B8]"
              >
                Apply
              </button>
            </form>
          )}

          {couponError && (
            <p
              id="coupon-error-msg"
              role="alert"
              className="mt-1.5 text-[12px] font-semibold text-[#E6222E]"
            >
              {couponError}
            </p>
          )}

          {publicCoupons.length > 0 && (
            <div className="mt-2.5">
              <button
                type="button"
                aria-expanded={couponsOpen}
                onClick={() => setCouponsOpen((o) => !o)}
                className="inline-flex cursor-pointer items-center gap-0.5 text-[12.5px] font-bold text-[#0033B8] hover:underline"
              >
                <span>View coupons</span>
                <LuChevronRight
                  aria-hidden
                  className={cn(
                    "size-3.5 transition-transform duration-200",
                    couponsOpen && "rotate-90",
                  )}
                />
              </button>

              {couponsOpen && (
                <div className="mt-2 flex flex-col gap-2">
                  {publicCoupons.map((c) => (
                    <div
                      key={c.code}
                      className="flex items-center justify-between gap-2 rounded-[12px] border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="text-[12.5px] font-extrabold text-[#142438]">
                          {c.code} <DevTodoChip label="sample" />
                        </p>
                        <p className="text-[11.5px] text-[#4A5B73]">{c.rule}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setCouponInput(c.code);
                          onApplyCoupon(c.code);
                          setCouponsOpen(false);
                        }}
                        className="shrink-0 cursor-pointer text-[12px] font-bold text-[#0033B8] hover:underline"
                      >
                        Apply
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Price details */}
        <div className="mt-5 border-t border-[#EDF1F5] pt-5">
          <h3 className="text-[16px] font-extrabold text-[#142438]">
            Price details
          </h3>

          <dl className="mt-3.5 flex flex-col gap-2.5 text-[14px]">
            <div className="flex items-center justify-between">
              <dt className="text-[#4A5B73]">Items ({totalQty})</dt>
              <dd className="font-semibold text-[#142438] tabular-nums">
                {formatInr(itemsMrp)}
              </dd>
            </div>

            {mrpDiscount > 0 && (
              <div className="flex items-center justify-between">
                <dt className="text-[#4A5B73]">Discount on MRP</dt>
                <dd className="font-bold text-[#1B9800] tabular-nums">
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

            {appliedCoupon && (
              <div className="flex items-center justify-between">
                <dt className="text-[#4A5B73]">Coupon {appliedCoupon.code}</dt>
                <dd className="font-bold text-[#1B9800] tabular-nums">
                  − {formatInr(appliedCoupon.amount)}
                </dd>
              </div>
            )}

            <div className="flex items-center justify-between">
              <dt className="text-[#4A5B73]">Shipping</dt>
              <dd className="font-semibold text-[#142438]">
                At checkout <DevTodoChip label="TODO" />
              </dd>
            </div>

            <div className="mt-1 flex items-baseline justify-between border-t border-dashed border-[#CBD5E1] pt-3.5">
              <dt className="text-[16px] font-extrabold text-[#142438]">Total</dt>
              <dd
                aria-live="polite"
                className="text-[28px] leading-none font-extrabold text-[#142438] tabular-nums"
              >
                {formatInr(finalTotal)}
              </dd>
            </div>
          </dl>

          <p className="mt-1 text-right text-[11.5px] text-[#64748B]">
            Incl. of all taxes <DevTodoChip label="TODO GST" /> · sample prices
          </p>

          {totalSavings > 0 && (
            <p className="mt-3 rounded-[10px] bg-[#EEF9EB] px-3 py-2 text-center text-[12.5px] font-bold text-[#146E00] tabular-nums">
              You save {formatInr(totalSavings)} on this order
            </p>
          )}
        </div>

        {/* Checkout CTA */}
        <div className="mt-5">
          {checkoutBlockReason ? (
            <button
              type="button"
              aria-disabled="true"
              aria-describedby="checkout-block-reason"
              className="inline-flex h-[52px] w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-[#DCE3EA] px-6 text-[15px] font-extrabold text-[#64748B]"
            >
              <LuLock aria-hidden className="size-4" />
              <span>Checkout</span>
            </button>
          ) : (
            <Link
              href={routes.public.checkout}
              className="inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#1B9800] px-6 text-[15px] font-extrabold text-white transition-colors hover:bg-[#157A00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B9800]"
            >
              <LuLock aria-hidden className="size-4" />
              <span>Checkout</span>
            </Link>
          )}

          {checkoutBlockReason ? (
            <p
              id="checkout-block-reason"
              role="alert"
              className="mt-2 text-center text-[12px] font-semibold text-[#E6222E]"
            >
              {checkoutBlockReason}
            </p>
          ) : (
            <p className="mt-2 text-center text-[12px] text-[#64748B]">
              Log in or sign up at the next step. Your cart stays as it is.
            </p>
          )}
        </div>

        {/* Ways to pay (text chips only) */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
          {["UPI", "Cards", "Net banking", "Cash on delivery"].map((method) => (
            <span
              key={method}
              className="rounded-full border border-[#E6ECF2] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-semibold text-[#4A5B73]"
            >
              {method}
            </span>
          ))}
        </div>

        {/* 2x2 Trust grid */}
        <div className="mt-4 grid grid-cols-2 gap-2 text-[11.5px] font-semibold text-[#142438]">
          <div className="flex items-center gap-1.5 rounded-[10px] border border-[#EDF1F5] bg-[#F8FAFC] px-2.5 py-2">
            <LuCreditCard aria-hidden className="size-3.5 shrink-0 text-[#0033B8]" />
            <span>Cash on delivery</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-[10px] border border-[#EDF1F5] bg-[#F8FAFC] px-2.5 py-2">
            <LuShieldCheck aria-hidden className="size-3.5 shrink-0 text-[#0033B8]" />
            <span>Secure payment</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-[10px] border border-[#EDF1F5] bg-[#F8FAFC] px-2.5 py-2">
            <LuFileText aria-hidden className="size-3.5 shrink-0 text-[#0033B8]" />
            <span>
              GST invoice <DevTodoChip label="TODO" />
            </span>
          </div>
          <div className="flex items-center gap-1.5 rounded-[10px] border border-[#EDF1F5] bg-[#F8FAFC] px-2.5 py-2">
            <LuRotateCcw aria-hidden className="size-3.5 shrink-0 text-[#0033B8]" />
            <span>
              Returns <DevTodoChip label="TODO" />
            </span>
          </div>
        </div>
      </div>

      {/* Ink bulk card */}
      <div className="flex items-center justify-between gap-3 rounded-[18px] bg-[#142438] px-4 py-3.5 text-white">
        <div>
          <p className="text-[13.5px] font-extrabold leading-tight">
            Ordering for a whole team?
          </p>
          <p className="mt-0.5 text-[12px] text-white/75">
            One quote for the full squad.
          </p>
        </div>
        <Link
          href="/contact?type=bulk-merch"
          className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full bg-[#FFCC0D] px-4 text-[12.5px] font-extrabold text-[#142438] hover:bg-[#F2C000]"
        >
          <span>Bulk quote</span>
          <LuArrowRight aria-hidden className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}
