"use client";

import Link from "next/link";
import { LuCheck } from "react-icons/lu";

import { routes } from "@/config/routes";
import type { PlacedOrder, PlacedOrderStatus } from "@/lib/shop-types";
import { cn } from "@/lib/utils";

import { DevTodoChip } from "./dev-todo-chip";

export function formatOrderTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return "";
  }
}

export function formatOrderShortDateTime(iso: string): string {
  try {
    const d = new Date(iso);
    const datePart = d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
    return `${datePart}, ${formatOrderTime(iso)}`;
  } catch {
    return "Today";
  }
}

export type OrderTrackerCardProps = {
  heading?: string;
  order: PlacedOrder;
  status: PlacedOrderStatus;
  footer?: React.ReactNode;
};

/** Reusable 5-step horizontal order tracker used on /order/[id] and /account/orders/[id]. */
export function OrderTrackerCard({
  heading = "Order status",
  order,
  status,
  footer,
}: OrderTrackerCardProps) {
  const timeOnly = formatOrderTime(order.createdAt);
  const dateTimeLabel = formatOrderShortDateTime(order.createdAt);
  const methodLabel =
    order.paymentMethod === "cod"
      ? "Cash on delivery"
      : order.paymentMethod === "upi"
        ? "UPI"
        : order.paymentMethod === "card"
          ? "Card"
          : "Net banking";

  const steps = [
    { num: 1, label: "Placed", sub: dateTimeLabel, state: "done" as const },
    {
      num: 2,
      label: status === "cod" ? "Cash on delivery" : "Paid",
      sub:
        status === "cod"
          ? "Pay on delivery"
          : status === "paid"
            ? `${methodLabel} · ${timeOnly}`
            : status === "confirming"
              ? "Waiting…"
              : "Not paid",
      state:
        status === "paid" || status === "cod"
          ? ("done" as const)
          : status === "confirming"
            ? ("current" as const)
            : ("waiting" as const),
    },
    {
      num: 3,
      label: "Packed",
      sub: null,
      state:
        status === "paid" || status === "cod"
          ? ("current" as const)
          : ("waiting" as const),
    },
    { num: 4, label: "Shipped", sub: null, state: "waiting" as const },
    {
      num: 5,
      label: "Delivered",
      sub: "date-todo",
      state: "waiting" as const,
    },
  ];

  const fillPct = status === "paid" || status === "cod" ? "48%" : "12%";

  return (
    <section
      aria-labelledby="order-status-tracker-heading"
      className="rounded-[22px] border border-[#E6ECF2] bg-white p-5 sm:p-7"
    >
      <h2
        id="order-status-tracker-heading"
        className="text-[11.5px] font-extrabold tracking-[0.14em] text-[#64748B] uppercase"
      >
        {heading}
      </h2>

      <div className="relative mt-6">
        <div
          aria-hidden="true"
          className="absolute top-[16px] right-[10%] left-[10%] h-[3px] rounded-full bg-[#E6ECF2]"
        />
        <div
          aria-hidden="true"
          style={{ width: fillPct }}
          className="order-line-fill absolute top-[16px] left-[10%] h-[3px] origin-left rounded-full bg-goplay-green"
        />

        <ol className="relative z-10 grid grid-cols-5 gap-1">
          {steps.map((s) => (
            <li key={s.num} className="flex flex-col items-center text-center">
              <span
                className={cn(
                  "flex size-[34px] items-center justify-center rounded-full text-[13px] font-extrabold tabular-nums",
                  s.state === "done"
                    ? "bg-goplay-green text-white"
                    : s.state === "current"
                      ? "border-2 border-goplay-green bg-white text-goplay-ink"
                      : "bg-[#E6ECF2] text-[#64748B]",
                )}
              >
                {s.state === "done" ? (
                  <LuCheck aria-hidden className="size-4" strokeWidth={3} />
                ) : (
                  s.num
                )}
              </span>
              <p
                className={cn(
                  "mt-2 text-[12px] font-extrabold leading-tight sm:text-[13px]",
                  s.state === "waiting" ? "text-[#8A96A5]" : "text-goplay-ink",
                )}
              >
                {s.label}
              </p>
              {s.sub === "date-todo" ? (
                <p className="mt-0.5 text-[11px] text-[#8A96A5]">
                  Date — <DevTodoChip label="TODO" />
                </p>
              ) : s.sub ? (
                <p className="mt-0.5 text-[11px] leading-tight text-[#64748B]">
                  {s.sub}
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      </div>

      {footer && <div className="mt-5">{footer}</div>}
    </section>
  );
}

/** Reusable Made-to-order chips card used on /order/[id] and /account/orders/[id]. */
export function MadeToOrderCard({
  order,
  heading = "Printing starts now.",
}: {
  order: PlacedOrder;
  heading?: string;
}) {
  const customChips: string[] = [];
  for (const item of order.items) {
    if (item.personalisationRows?.length) {
      for (const r of item.personalisationRows) {
        const text = `${r.name}${r.number ? ` ${r.number}` : ""}`.trim();
        if (text) customChips.push(text.toUpperCase());
      }
    }
    if (item.engravingText) {
      customChips.push(item.engravingText.toUpperCase());
    }
  }

  if (customChips.length === 0) return null;

  return (
    <section
      aria-labelledby="made-to-order-heading"
      className="rounded-[22px] border border-[#DDD6FE] bg-[#F5F3FF] p-5 sm:p-6"
    >
      <p
        id="made-to-order-heading"
        className="text-[11px] font-extrabold tracking-[0.14em] text-[#5B47C7] uppercase"
      >
        Made to order
      </p>
      <h3 className="mt-1 text-[17px] font-extrabold text-goplay-ink">
        {heading}
      </h3>
      <p className="mt-1 text-[13.5px] text-[#4A5B73]">
        Names on the jerseys and trophy text, exactly as you typed them:
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {customChips.map((chip, idx) => (
          <span
            key={`${chip}-${idx}`}
            className="rounded-[10px] border border-[#DDD6FE] bg-white px-3 py-1.5 text-[12.5px] font-extrabold tracking-[0.02em] text-goplay-ink"
          >
            {chip}
          </span>
        ))}
      </div>
      <p className="mt-3.5 text-[12.5px] text-[#4A5B73]">
        Spotted a spelling mistake? Message us within{" "}
        <DevTodoChip label="TODO hours" /> on{" "}
        <Link
          href={routes.public.contact}
          className="font-bold text-goplay-blue hover:underline"
        >
          WhatsApp
        </Link>{" "}
        <DevTodoChip label="TODO number" />.
      </p>
    </section>
  );
}
