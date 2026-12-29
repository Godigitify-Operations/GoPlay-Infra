"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { routes } from "@/config/routes";
import { formatInr } from "@/lib/shop-storage";

import {
  clearCartAfterOrder,
  generateOrderId,
  savePlacedOrder,
  updateCheckoutState,
  useCheckoutHydrated,
  useCheckoutState,
} from "../../checkout-store";
import { CheckoutShell, useCartTotals } from "./checkout-shell";
import { PayButton } from "./pay-button";
import { PaymentDialog, type OnlineMethodKey } from "./payment-dialog";

export function PaymentStepView() {
  const router = useRouter();
  const hydrated = useCheckoutHydrated();
  const state = useCheckoutState();
  const totals = useCartTotals();
  const firstFieldRef = useRef<HTMLInputElement | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMethod, setDialogMethod] = useState<OnlineMethodKey>("upi");
  const [submittingCod, setSubmittingCod] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  // Route guards (skip once we've just cleared cart and are redirecting to /order/[id]).
  useEffect(() => {
    if (!hydrated || redirecting) return;
    if (totals.items.length === 0) {
      router.replace(routes.public.cart);
      return;
    }
    if (!state.user) {
      router.replace(routes.public.checkoutLogin);
      return;
    }
    if (!state.chosenAddress) {
      router.replace(routes.public.checkoutAddress);
    }
  }, [
    hydrated,
    redirecting,
    totals.items.length,
    state.user,
    state.chosenAddress,
    router,
  ]);

  useEffect(() => {
    if (!hydrated || !state.user || !state.chosenAddress) return;
    const id = window.setTimeout(() => firstFieldRef.current?.focus(), 100);
    return () => window.clearTimeout(id);
  }, [hydrated, state.user, state.chosenAddress]);

  if (
    !hydrated ||
    redirecting ||
    totals.items.length === 0 ||
    !state.user ||
    !state.chosenAddress
  ) {
    return null;
  }

  function finalizeOrder(args: {
    status: "paid" | "cod";
    method: OnlineMethodKey | "cod";
    subMethod?: string | null;
    paymentRef?: string | null;
  }) {
    if (!state.user || !state.chosenAddress) return;
    const orderId = generateOrderId();
    savePlacedOrder({
      id: orderId,
      status: args.status,
      createdAt: new Date().toISOString(),
      user: state.user,
      address: state.chosenAddress,
      gst: state.gst,
      paymentMethod: args.method,
      paymentSubMethod: args.subMethod ?? null,
      paymentRef: args.paymentRef ?? null,
      items: [...totals.items],
      totalQty: totals.totalQty,
      itemsMrp: totals.itemsMrp,
      mrpDiscount: totals.mrpDiscount,
      couponCode: totals.coupon?.code ?? null,
      couponAmount: totals.couponAmount,
      finalTotal: totals.finalTotal,
      isSample: true,
    });
    setRedirecting(true);
    setDialogOpen(false);
    clearCartAfterOrder();
    router.replace(routes.public.order(orderId));
  }

  function handlePlaceCod() {
    setSubmittingCod(true);
    window.setTimeout(() => {
      finalizeOrder({
        status: "cod",
        method: "cod",
        subMethod: "Cash on delivery",
        paymentRef: null,
      });
    }, 650);
  }

  const mobileLabel =
    state.paymentMethod === "cod"
      ? `Place order · ${formatInr(totals.finalTotal)}`
      : `Pay ${formatInr(totals.finalTotal)}`;

  return (
    <CheckoutShell
      step="payment"
      title="Payment"
      subtitle="Choose how you want to pay."
      mobileAction={{
        label: mobileLabel,
        disabled: submittingCod,
        onClick: () => document.getElementById("co-pay-submit")?.click(),
      }}
    >
      <div className="rounded-[24px] border border-[#E6ECF2] bg-white p-5 sm:p-7">
        <PayButton
          method={state.paymentMethod}
          onChangeMethod={(paymentMethod) =>
            updateCheckoutState({ paymentMethod })
          }
          totalPaise={totals.finalTotal}
          hasPersonalised={totals.hasPersonalised}
          onOpenOnlinePayment={(method) => {
            setDialogMethod(method);
            setDialogOpen(true);
          }}
          onPlaceCodOrder={handlePlaceCod}
          submitting={submittingCod}
          firstFieldRef={firstFieldRef}
        />
      </div>

      <PaymentDialog
        open={dialogOpen}
        initialMethod={dialogMethod}
        totalPaise={totals.finalTotal}
        onClose={() => setDialogOpen(false)}
        onSuccess={({ method, subMethod, paymentRef }) => {
          finalizeOrder({
            status: "paid",
            method,
            subMethod,
            paymentRef,
          });
        }}
      />
    </CheckoutShell>
  );
}
