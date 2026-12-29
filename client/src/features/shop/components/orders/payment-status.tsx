"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  LuCheck,
  LuCircleAlert,
  LuLoaderCircle,
} from "react-icons/lu";

import { routes } from "@/config/routes";

import type { PlacedOrder, PlacedOrderStatus } from "../../checkout-store";
import { DevSampleText } from "@/components/shared/dev-sample-text";
import { DevTodoChip } from "@/components/shared/dev-todo-chip";

type PaymentStatusProps = {
  order: PlacedOrder;
  status: PlacedOrderStatus;
  onSwitchToCod: () => void;
};

function formatMmSs(totalSec: number): string {
  const safe = Math.max(0, totalSec);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function PaymentStatus({
  order,
  status,
  onSwitchToCod,
}: PaymentStatusProps) {
  const firstName = order.user.name.trim().split(/\s+/)[0] || "there";
  const [holdSec, setHoldSec] = useState(15 * 60);

  useEffect(() => {
    if (status !== "failed") return;
    const id = window.setInterval(() => {
      setHoldSec((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [status]);

  if (status === "confirming") {
    return (
      <div className="mx-auto max-w-[640px] py-8 text-center sm:py-10">
        <div className="mx-auto flex size-[76px] items-center justify-center rounded-full bg-[#EEF3FD] text-goplay-blue">
          <LuLoaderCircle
            aria-hidden
            className="size-9 animate-spin motion-reduce:animate-none"
          />
        </div>
        <h1 className="mt-5 text-[32px] leading-[1.08] font-extrabold tracking-[-0.03em] text-goplay-ink sm:text-[42px]">
          Confirming your payment…
        </h1>
        <p className="mx-auto mt-3 max-w-[460px] text-[15px] leading-relaxed text-[#4A5B73]">
          Checking with the payment partner every 3 seconds. You can safely
          leave this page — we&apos;ll email{" "}
          <strong className="font-bold text-goplay-ink">
            {order.user.email}
          </strong>{" "}
          as soon as it&apos;s confirmed.
        </p>

        <div
          aria-hidden="true"
          className="mx-auto mt-5 h-2 w-[260px] overflow-hidden rounded-full bg-[#E6ECF2]"
        >
          <div className="order-progress-slide h-full w-1/2 rounded-full bg-goplay-blue" />
        </div>

        <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#F1F4F8] px-4 py-1.5 text-[13px] font-bold text-goplay-ink">
          <span>Order {order.id}</span>
          {order.isSample && <DevTodoChip label="sample" />}
        </p>
      </div>
    );
  }

  if (status === "failed") {
    return (
      <div className="mx-auto max-w-[640px] py-8 text-center sm:py-10">
        <div className="mx-auto flex size-[76px] items-center justify-center rounded-full bg-[#FDECEC] text-goplay-red">
          <LuCircleAlert aria-hidden className="size-9" strokeWidth={2.2} />
        </div>
        <h1 className="mt-5 text-[32px] leading-[1.08] font-extrabold tracking-[-0.03em] text-goplay-ink sm:text-[42px]">
          Payment didn&apos;t go through.
        </h1>
        <p className="mx-auto mt-3 max-w-[460px] text-[15px] leading-relaxed text-[#4A5B73]">
          No money was taken. Your items are held for{" "}
          <strong className="font-extrabold text-goplay-ink tabular-nums">
            {formatMmSs(holdSec)}
          </strong>
          .
        </p>

        <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#F1F4F8] px-4 py-1.5 text-[13px] font-bold text-goplay-ink">
          <span>Order {order.id}</span>
          {order.isSample && <DevTodoChip label="sample" />}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={routes.public.checkoutPayment}
            className="inline-flex h-12 items-center justify-center rounded-full bg-goplay-ink px-7 text-[14.5px] font-extrabold text-white transition-colors hover:bg-goplay-blue"
          >
            Try again
          </Link>
          <Link
            href={routes.public.checkoutPayment}
            className="inline-flex h-12 items-center justify-center rounded-full border-2 border-goplay-ink bg-white px-6 text-[14.5px] font-extrabold text-goplay-ink transition-colors hover:bg-goplay-paper"
          >
            Choose another way
          </Link>
          <button
            type="button"
            onClick={onSwitchToCod}
            className="inline-flex h-12 cursor-pointer items-center justify-center rounded-full border border-[#DCE3EA] bg-white px-6 text-[14.5px] font-bold text-goplay-ink hover:border-goplay-ink"
          >
            Cash on delivery instead
          </button>
        </div>
      </div>
    );
  }

  // Paid or Cash on delivery
  const isCod = status === "cod";

  return (
    <div className="mx-auto max-w-[700px] pt-6 pb-8 text-center sm:pt-10 sm:pb-10">
      {/* Animated green tick with 2x ring pulse */}
      <div className="relative mx-auto flex size-[76px] items-center justify-center">
        <span
          aria-hidden="true"
          className="order-ring-pulse absolute inset-0 rounded-full bg-goplay-green/25"
        />
        <span className="order-tick-pop relative flex size-[76px] items-center justify-center rounded-full bg-goplay-green text-white shadow-[0_14px_30px_-10px_rgba(27,152,0,0.45)]">
          <LuCheck aria-hidden className="size-10" strokeWidth={3} />
        </span>
      </div>

      <h1 className="mt-6 text-[34px] leading-[1.06] font-extrabold tracking-[-0.03em] text-goplay-ink sm:text-[48px]">
        Thank you, {firstName}. Your order is placed.
      </h1>

      <p className="mx-auto mt-3 max-w-[520px] text-[15.5px] text-[#4A5B73]">
        {isCod
          ? `Order confirmed. Pay on delivery. We've emailed the details to ${order.user.email}.`
          : `Payment received. We've emailed the details to ${order.user.email}.`}
      </p>

      <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#F1F4F8] px-4 py-1.5 text-[13.5px] text-goplay-ink">
        <span>Order</span>
        <strong className="font-extrabold tracking-[0.02em] tabular-nums">
          {order.id}
        </strong>
        {order.isSample && (
          <DevSampleText className="text-[11.5px] font-semibold text-[#64748B]">
            sample
          </DevSampleText>
        )}
      </div>

      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row sm:items-center">
        <Link
          href={routes.public.account}
          className="inline-flex h-12 items-center justify-center rounded-full bg-goplay-ink px-7 text-[14.5px] font-extrabold text-white transition-colors hover:bg-goplay-blue"
        >
          Track this order
        </Link>
        <Link
          href={routes.public.shop}
          className="inline-flex h-12 items-center justify-center rounded-full border-2 border-goplay-ink bg-white px-7 text-[14.5px] font-extrabold text-goplay-ink transition-colors hover:bg-goplay-paper"
        >
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
