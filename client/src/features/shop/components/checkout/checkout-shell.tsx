"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  LuChevronDown,
  LuChevronLeft,
  LuLock,
  LuShoppingCart,
} from "react-icons/lu";

import { routes } from "@/config/routes";
import { site } from "@/config/site";
import { formatInr } from "@/lib/shop-storage";
import { cn } from "@/lib/utils";

import { useCartItems } from "../../cart-store";
import {
  evaluateSampleCoupon,
  useCheckoutState,
} from "../../checkout-store";
import { DevTodoChip } from "../catalogue/dev-todo-chip";
import { CheckoutStepsBar, type CheckoutStepKey } from "./checkout-steps-bar";
import { OrderSummary } from "./order-summary";

export function useCartTotals() {
  const items = useCartItems();
  const state = useCheckoutState();

  return useMemo(() => {
    let totalQty = 0;
    let itemsMrp = 0;
    let subtotal = 0;
    let hasPersonalised = false;
    const personalisedNames: string[] = [];

    for (const item of items) {
      totalQty += item.quantity;
      const unitMrp =
        typeof item.mrp === "number" && item.mrp > item.price
          ? item.mrp
          : item.price;
      itemsMrp += unitMrp * item.quantity;
      subtotal += item.price * item.quantity;
      if (item.personalisationRows?.length || item.engravingText) {
        hasPersonalised = true;
        personalisedNames.push(item.name.toLowerCase());
      }
    }

    const mrpDiscount = Math.max(0, itemsMrp - subtotal);
    const coupon = evaluateSampleCoupon(state.appliedCouponCode, subtotal);
    const couponAmount = coupon?.amount ?? 0;
    const finalTotal = Math.max(0, subtotal - couponAmount);

    return {
      items,
      totalQty,
      itemsMrp,
      subtotal,
      mrpDiscount,
      coupon,
      couponAmount,
      finalTotal,
      hasPersonalised,
      personalisedNames,
    };
  }, [items, state.appliedCouponCode]);
}

type CheckoutFrameProps = {
  children: React.ReactNode;
};

/** Slim distraction-free header + one-line footer used by all 4 /checkout/* pages. */
export function CheckoutFrame({ children }: CheckoutFrameProps) {
  const items = useCartItems();

  function confirmLeave(e: React.MouseEvent<HTMLAnchorElement>) {
    if (items.length === 0) return;
    if (!window.confirm("Leave checkout? Your cart is saved.")) {
      e.preventDefault();
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <header className="border-b border-[#E6ECF2] bg-white">
        <div className="mx-auto flex h-[64px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:h-[76px] lg:px-14">
          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href={routes.public.shop}
              onClick={confirmLeave}
              className="shrink-0"
            >
              <Image
                src="/images/logo.png"
                alt={site.name}
                width={160}
                height={114}
                loading="eager"
                sizes="90px"
                className="h-[36px] w-auto object-contain sm:h-[44px]"
              />
            </Link>
            <span aria-hidden="true" className="h-6 w-px bg-[#DCE3EA]" />
            <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#146E00] sm:text-[14px]">
              <LuLock aria-hidden className="size-4" />
              <span>Secure checkout</span>
            </span>
          </div>

          <Link
            href={routes.public.cart}
            className="inline-flex items-center gap-1 text-[13.5px] font-bold text-[#4A5B73] hover:text-goplay-ink"
          >
            <LuChevronLeft aria-hidden className="size-4" />
            <span className="sm:hidden">Cart</span>
            <span className="hidden sm:inline">Back to cart</span>
          </Link>
        </div>
      </header>

      <div className="flex flex-1 flex-col">{children}</div>

      <footer className="border-t border-[#E6ECF2] bg-white py-5">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 text-[12.5px] text-[#64748B] lg:px-14">
          <p>© 2026 GoPlay Infra</p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Link href={routes.public.terms} className="hover:text-goplay-ink">
              Terms
            </Link>
            <span aria-hidden="true">·</span>
            <Link
              href={routes.public.shippingReturns}
              className="hover:text-goplay-ink"
            >
              Shipping and returns
            </Link>
            <span aria-hidden="true">·</span>
            <Link href={routes.public.privacy} className="hover:text-goplay-ink">
              Privacy
            </Link>
            <span aria-hidden="true">·</span>
            <Link href={routes.public.contact} className="hover:text-goplay-ink">
              Help <DevTodoChip label="TODO phone" />
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

type CheckoutShellProps = {
  step: CheckoutStepKey;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  mobileAction?: {
    label: string;
    onClick: () => void;
    disabled?: boolean;
  } | null;
};

/** Two-column body with heading, 5-step bar, collapsible mobile summary, sticky desktop summary, and optional mobile bottom bar. */
export function CheckoutShell({
  step,
  title,
  subtitle,
  children,
  mobileAction = null,
}: CheckoutShellProps) {
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const state = useCheckoutState();
  const totals = useCartTotals();

  const addressDone = step === "summary" || step === "payment";
  const shippingPendingLabel =
    step === "summary" || step === "payment" ? "—" : "After address";

  return (
    <>
      {/* Mobile collapsible order summary bar */}
      <div className="border-b border-[#E6ECF2] bg-white lg:hidden">
        <button
          type="button"
          aria-expanded={mobileSummaryOpen}
          onClick={() => setMobileSummaryOpen((o) => !o)}
          className="flex h-[52px] w-full cursor-pointer items-center justify-between px-4 text-[14px]"
        >
          <span className="inline-flex items-center gap-2 font-bold text-goplay-blue">
            <LuShoppingCart aria-hidden className="size-4" />
            <span>
              {mobileSummaryOpen ? "Hide order summary" : "Show order summary"}
            </span>
            <LuChevronDown
              aria-hidden
              className={cn(
                "size-4 transition-transform duration-200",
                mobileSummaryOpen && "rotate-180",
              )}
            />
          </span>
          <span className="font-extrabold text-goplay-ink tabular-nums">
            {formatInr(totals.finalTotal)}
          </span>
        </button>

        {mobileSummaryOpen && (
          <div className="co-step-in border-t border-[#EDF1F5] p-3">
            <OrderSummary
              items={totals.items}
              totalQty={totals.totalQty}
              itemsMrp={totals.itemsMrp}
              mrpDiscount={totals.mrpDiscount}
              couponCode={totals.coupon?.code ?? null}
              couponAmount={totals.couponAmount}
              hasPersonalised={totals.hasPersonalised}
              addressDone={addressDone}
              codSelected={state.paymentMethod === "cod"}
              finalTotal={totals.finalTotal}
              shippingPendingLabel={shippingPendingLabel}
            />
          </div>
        )}
      </div>

      {/* Main body */}
      <div
        className={cn(
          "mx-auto w-full max-w-[1440px] flex-1 px-3 pt-6 sm:px-4 lg:px-14 lg:pt-8 lg:pb-16",
          mobileAction ? "pb-28" : "pb-12",
        )}
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-[30px] leading-none font-extrabold tracking-[-0.03em] text-goplay-ink sm:text-[38px]">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-2 text-[14.5px] font-medium text-[#4A5B73]">
                {subtitle}
              </p>
            )}
          </div>

          <CheckoutStepsBar current={step} />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_420px]">
          <div className="co-step-in min-w-0">{children}</div>

          <aside className="hidden lg:sticky lg:top-[30px] lg:block lg:self-start">
            <OrderSummary
              items={totals.items}
              totalQty={totals.totalQty}
              itemsMrp={totals.itemsMrp}
              mrpDiscount={totals.mrpDiscount}
              couponCode={totals.coupon?.code ?? null}
              couponAmount={totals.couponAmount}
              hasPersonalised={totals.hasPersonalised}
              addressDone={addressDone}
              codSelected={state.paymentMethod === "cod"}
              finalTotal={totals.finalTotal}
              shippingPendingLabel={shippingPendingLabel}
            />
          </aside>
        </div>
      </div>

      {/* Optional mobile sticky bottom bar (omitted on /checkout/login per spec) */}
      {mobileAction && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-[#E3E9EF] bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-[#64748B]">To pay</p>
            <p className="text-[18px] leading-tight font-extrabold text-goplay-ink tabular-nums">
              {formatInr(totals.finalTotal)}
            </p>
          </div>
          <button
            type="button"
            disabled={mobileAction.disabled}
            onClick={mobileAction.onClick}
            className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-goplay-green px-6 text-[14px] font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {mobileAction.label}
          </button>
        </div>
      )}
    </>
  );
}
