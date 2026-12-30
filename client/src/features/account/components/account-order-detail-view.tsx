"use client";

import Link from "next/link";
import { useState } from "react";
import { LuExternalLink, LuPhoneCall, LuTruck } from "react-icons/lu";

import { routes } from "@/config/routes";
import { DevSampleText } from "@/components/shared/dev-sample-text";
import { DevTodoChip } from "@/components/shared/dev-todo-chip";
import { OrderItems } from "@/components/shared/order-items";
import {
  MadeToOrderCard,
  OrderTrackerCard,
  formatOrderShortDateTime,
} from "@/components/shared/order-parts";
import { formatInr } from "@/lib/shop-storage";
import { cn } from "@/lib/utils";

import { cancelAccountOrder, useAccountOrders } from "../account-store";
import { CancelOrderDialog } from "./cancel-order-dialog";

type AccountOrderDetailViewProps = {
  orderId: string;
};

export function AccountOrderDetailView({
  orderId,
}: AccountOrderDetailViewProps) {
  const orders = useAccountOrders();
  const order = orders.find((o) => o.id === orderId) ?? null;

  const [cancelOpen, setCancelOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  if (!order) {
    return (
      <div className="rounded-[22px] border border-[#E6ECF2] bg-white px-6 py-16 text-center">
        <h1 className="text-[24px] font-extrabold text-goplay-ink">
          Order not found
        </h1>
        <p className="mt-1.5 text-[14.5px] text-[#4A5B73]">
          We couldn&apos;t find order{" "}
          <strong className="font-bold text-goplay-ink">{orderId}</strong>.
        </p>
        <Link
          href={routes.public.accountOrders}
          className="mt-5 inline-flex h-11 items-center rounded-full bg-goplay-ink px-6 text-[13.5px] font-extrabold text-white hover:bg-goplay-blue"
        >
          Back to my orders
        </Link>
      </div>
    );
  }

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

  const methodLabel =
    order.paymentMethod === "cod"
      ? "Cash on delivery"
      : order.paymentMethod === "upi"
        ? "UPI"
        : order.paymentMethod === "card"
          ? "Card"
          : "Net banking";

  const hasPersonalised = order.items.some(
    (i) => i.personalisationRows?.length || i.engravingText,
  );

  const trackerStatus =
    order.lifecycle === "cod"
      ? "cod"
      : order.lifecycle === "cancelled"
        ? "failed"
        : "paid";

  function showNotice(msg: string) {
    setNotice(msg);
    window.setTimeout(() => setNotice((curr) => (curr === msg ? null : curr)), 3400);
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-[30px] leading-tight font-extrabold tracking-[-0.03em] text-goplay-ink sm:text-[34px]">
        Order details
      </h1>

      {notice && (
        <p
          role="status"
          className="rounded-[12px] bg-[#EEF9EB] px-4 py-2.5 text-[13px] font-bold text-[#146E00]"
        >
          {notice}
        </p>
      )}

      {/* Top card */}
      <div className="flex flex-col gap-4 rounded-[20px] border border-[#E6ECF2] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[14px] text-[#4A5B73]">
            Order{" "}
            <strong className="font-extrabold text-goplay-ink tabular-nums">
              {order.id}
            </strong>{" "}
            · placed {order.placedLabel}
          </p>
          <span
            className={cn(
              "mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-extrabold",
              pillClasses,
            )}
          >
            <span
              aria-hidden="true"
              className={cn("size-1.5 rounded-full", dotClasses)}
            />
            {order.statusPillText}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={routes.public.contact}
            className="inline-flex h-10 items-center gap-1.5 rounded-[12px] border border-[#DCE3EA] bg-white px-4 text-[13px] font-bold text-goplay-ink hover:border-goplay-ink"
          >
            <LuPhoneCall aria-hidden className="size-3.5" />
            <span>Help</span>
          </Link>

          <button
            type="button"
            disabled={!order.canInvoice}
            onClick={() =>
              showNotice(
                order.canInvoice
                  ? `Invoice PDF for ${order.id} will download once connected to the API.`
                  : "Invoice becomes available once packed.",
              )
            }
            className={cn(
              "inline-flex h-10 items-center rounded-[12px] border px-4 text-[13px] font-bold transition-colors",
              order.canInvoice
                ? "cursor-pointer border-[#DCE3EA] bg-white text-goplay-ink hover:border-goplay-ink"
                : "cursor-not-allowed border-[#E6ECF2] bg-[#F8FAFC] text-[#8A96A5]",
            )}
          >
            {order.canInvoice ? "Download invoice" : "Invoice after packing"}
          </button>

          {order.canCancel && (
            <button
              type="button"
              onClick={() => setCancelOpen(true)}
              className="inline-flex h-10 cursor-pointer items-center rounded-[12px] border border-goplay-red/45 bg-white px-4 text-[13px] font-bold text-goplay-red hover:bg-[#FDECEC]"
            >
              Cancel order
            </button>
          )}
        </div>
      </div>

      {/* Reused 5-step tracker card with courier strip footer */}
      <OrderTrackerCard
        heading="Tracking"
        order={order}
        status={trackerStatus}
        footer={
          order.courier ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[14px] bg-goplay-paper px-4 py-3 text-[13px]">
              <span className="inline-flex items-center gap-2 font-semibold text-goplay-ink">
                <LuTruck aria-hidden className="size-4 text-goplay-blue" />
                <span>
                  {order.courier.name} · AWB{" "}
                  <strong className="font-extrabold tabular-nums">
                    {order.courier.awb}
                  </strong>
                </span>
              </span>
              <a
                href={order.courier.trackUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-goplay-blue hover:underline"
              >
                <span>Track on courier site</span>
                <LuExternalLink aria-hidden className="size-3.5" />
              </a>
            </div>
          ) : (
            <p className="flex flex-wrap items-center gap-2 rounded-[14px] bg-goplay-paper px-4 py-3 text-[13px] text-[#4A5B73]">
              <LuTruck aria-hidden className="size-4 shrink-0 text-[#64748B]" />
              <span>
                Courier and tracking number appear here once shipped{" "}
                <DevTodoChip label="TODO courier" />.
              </span>
            </p>
          )
        }
      />

      {/* Two columns: Left (Made to order + Items), Right (Delivery, Payment, Invoice, Returns) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex flex-col gap-5">
          <MadeToOrderCard order={order} heading="Printing has started." />
          <OrderItems order={order} status={trackerStatus} />
        </div>

        <div className="flex flex-col gap-4">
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
              {order.lifecycle === "cod"
                ? "Cash on delivery"
                : order.lifecycle === "cancelled"
                  ? "Refunded"
                  : `Paid by ${methodLabel}`}
            </p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[#4A5B73] tabular-nums">
              {formatInr(order.finalTotal)}
              {order.paymentRef ? ` · Ref ${order.paymentRef}` : ""}
              <br />
              {formatOrderShortDateTime(order.createdAt)}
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
              onClick={() =>
                showNotice(
                  order.canInvoice
                    ? `Invoice PDF for ${order.id} will download once connected to the API.`
                    : "Invoice becomes available once packed.",
                )
              }
              className="mt-2.5 cursor-pointer text-[12.5px] font-bold text-goplay-blue hover:underline"
            >
              Download invoice (PDF)
            </button>
          </div>

          <div className="rounded-[18px] border border-[#E6ECF2] bg-white p-4 sm:p-5">
            <p className="text-[11px] font-extrabold tracking-[0.14em] text-[#64748B] uppercase">
              Returns
            </p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-[#4A5B73]">
              Printed and engraved items can be returned only if faulty or wrong{" "}
              <DevTodoChip label="TODO policy" />. Plain items: within — days of
              delivery <DevTodoChip label="TODO" />.
            </p>
            {order.canReturn && (
              <Link
                href={routes.public.accountOrderReturn(order.id)}
                className="mt-2.5 inline-block text-[12.5px] font-bold text-goplay-blue hover:underline"
              >
                Return or replace items
              </Link>
            )}
          </div>
        </div>
      </div>

      <CancelOrderDialog
        open={cancelOpen}
        orderId={order.id}
        hasPersonalised={hasPersonalised}
        paymentMethodLabel={order.paymentSubMethod ?? methodLabel}
        onClose={() => setCancelOpen(false)}
        onConfirm={(reason) => {
          cancelAccountOrder(order.id, reason);
          setCancelOpen(false);
          showNotice(`Order ${order.id} cancelled.`);
        }}
      />
    </div>
  );
}
