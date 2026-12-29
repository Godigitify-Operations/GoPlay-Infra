"use client";

import Link from "next/link";
import { useState } from "react";

import { routes } from "@/config/routes";

import {
  savePlacedOrder,
  useCheckoutHydrated,
  usePlacedOrder,
  type PlacedOrder,
} from "../../checkout-store";
import { OrderItems } from "./order-items";
import { OrderNextSteps } from "./order-next-steps";
import { PaymentStatus } from "./payment-status";

type OrderStatusViewProps = {
  orderId: string;
};

export function OrderStatusView({ orderId }: OrderStatusViewProps) {
  const hydrated = useCheckoutHydrated();
  const storedOrder = usePlacedOrder(orderId);
  const [overrideStatus, setOverrideStatus] = useState<
    PlacedOrder["status"] | null
  >(null);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-20 text-center text-[14px] text-[#64748B]">
        Loading order…
      </div>
    );
  }

  if (!storedOrder) {
    return (
      <div className="mx-auto flex max-w-[560px] flex-col items-center px-4 py-24 text-center">
        <h1 className="text-[28px] font-extrabold text-goplay-ink">
          Order not found
        </h1>
        <p className="mt-2 text-[15px] text-[#4A5B73]">
          We couldn&apos;t find order{" "}
          <strong className="font-bold text-goplay-ink">{orderId}</strong> in
          this browser session. Placed orders are saved in your account once
          connected.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={routes.public.account}
            className="inline-flex h-11 items-center rounded-full bg-goplay-ink px-6 text-[14px] font-extrabold text-white hover:bg-goplay-blue"
          >
            My orders
          </Link>
          <Link
            href={routes.public.shop}
            className="inline-flex h-11 items-center rounded-full border border-[#DCE3EA] bg-white px-6 text-[14px] font-bold text-goplay-ink hover:border-goplay-ink"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    );
  }

  const activeStatus = overrideStatus ?? storedOrder.status;

  function handleSwitchToCod() {
    if (!storedOrder) return;
    const updated: PlacedOrder = {
      ...storedOrder,
      status: "cod",
      paymentMethod: "cod",
      paymentSubMethod: "Cash on delivery",
      paymentRef: null,
    };
    savePlacedOrder(updated);
    setOverrideStatus("cod");
  }

  return (
    <div className="bg-[#F8FAFC] pb-16 lg:pb-20">
      <div className="mx-auto max-w-[1280px] px-4 pt-4 lg:px-8 lg:pt-6">
        <PaymentStatus
          order={storedOrder}
          status={activeStatus}
          onSwitchToCod={handleSwitchToCod}
        />

        <OrderNextSteps order={storedOrder} status={activeStatus}>
          <OrderItems order={storedOrder} status={activeStatus} />
        </OrderNextSteps>
      </div>
    </div>
  );
}
