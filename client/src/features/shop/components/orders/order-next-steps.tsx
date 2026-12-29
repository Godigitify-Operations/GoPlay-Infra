"use client";

import Link from "next/link";
import { useState } from "react";

import { DevSampleText } from "@/components/shared/dev-sample-text";
import { DevTodoChip } from "@/components/shared/dev-todo-chip";
import {
  MadeToOrderCard,
  OrderTrackerCard,
  formatOrderShortDateTime,
  formatOrderTime,
} from "@/components/shared/order-parts";
import { routes } from "@/config/routes";
import { formatInr } from "@/lib/shop-storage";
import type { PlacedOrder, PlacedOrderStatus } from "@/lib/shop-types";

export {
  MadeToOrderCard,
  OrderTrackerCard,
  formatOrderShortDateTime,
  formatOrderTime,
};

type OrderNextStepsProps = {
  order: PlacedOrder;
  status: PlacedOrderStatus;
  children: React.ReactNode;
};

export function OrderNextSteps({
  order,
  status,
  children,
}: OrderNextStepsProps) {
  const [invoiceNote, setInvoiceNote] = useState(false);

  const timeLabel = formatOrderShortDateTime(order.createdAt);
  const methodLabel =
    order.paymentMethod === "cod"
      ? "Cash on delivery"
      : order.paymentMethod === "upi"
        ? "UPI"
        : order.paymentMethod === "card"
          ? "Card"
          : "Net banking";

  return (
    <div className="flex flex-col gap-5">
      <OrderTrackerCard heading="Order status" order={order} status={status} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-5">
          <MadeToOrderCard order={order} heading="Printing starts now." />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-[18px] border border-[#E6ECF2] bg-white p-4 sm:p-5">
              <p className="text-[11px] font-extrabold tracking-[0.14em] text-[#64748B] uppercase">
                Delivery to
              </p>
              <p className="mt-2 text-[14px] font-extrabold text-goplay-ink">
                {order.address.placeName}
                {order.isSample && <DevSampleText> (sample)</DevSampleText>}
              </p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[#4A5B73]">
                {order.address.line1}
                {order.address.line2 ? `, ${order.address.line2}` : ""}
                <br />
                {order.address.city}, {order.address.state}{" "}
                {order.address.pincode}
                <br />
                {order.address.contactName} · {order.address.phone}
              </p>
            </div>

            <div className="rounded-[18px] border border-[#E6ECF2] bg-white p-4 sm:p-5">
              <p className="text-[11px] font-extrabold tracking-[0.14em] text-[#64748B] uppercase">
                Payment
              </p>
              <p className="mt-2 text-[14px] font-extrabold text-goplay-ink">
                {status === "cod"
                  ? "Cash on delivery"
                  : status === "paid"
                    ? `Paid by ${methodLabel}`
                    : status === "confirming"
                      ? `Confirming ${methodLabel}`
                      : "Payment failed"}
              </p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[#4A5B73] tabular-nums">
                {formatInr(order.finalTotal)}
                {order.paymentRef ? ` · Ref ${order.paymentRef}` : ""}
                <br />
                {timeLabel}
              </p>
            </div>

            <div className="rounded-[18px] border border-[#E6ECF2] bg-white p-4 sm:p-5">
              <p className="text-[11px] font-extrabold tracking-[0.14em] text-[#64748B] uppercase">
                Invoice
              </p>
              <p className="mt-2 text-[14px] font-extrabold text-goplay-ink">
                {order.gst.enabled && order.gst.businessName
                  ? `GST invoice · ${order.gst.businessName}`
                  : "Tax invoice"}
              </p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[#4A5B73]">
                Ready to download once the order is packed{" "}
                <DevTodoChip label="TODO" />.
              </p>
              <button
                type="button"
                onClick={() => setInvoiceNote(true)}
                className="mt-2.5 cursor-pointer text-[12.5px] font-bold text-goplay-blue hover:underline"
              >
                Download invoice (PDF)
              </button>
              {invoiceNote && (
                <p className="mt-1 text-[11.5px] text-[#64748B]">
                  Invoice PDF becomes available once packed.
                </p>
              )}
            </div>
          </div>
        </div>

        <div>{children}</div>
      </div>

      <p className="pt-2 text-center text-[13.5px] text-[#4A5B73]">
        Questions about this order?{" "}
        <Link
          href={routes.public.contact}
          className="font-bold text-goplay-blue hover:underline"
        >
          Chat on WhatsApp
        </Link>{" "}
        <DevTodoChip label="TODO number" /> · It is also saved in{" "}
        <Link
          href={routes.public.accountOrders}
          className="font-bold text-goplay-blue hover:underline"
        >
          My orders
        </Link>
        .
      </p>
    </div>
  );
}
