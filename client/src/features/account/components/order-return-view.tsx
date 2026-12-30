"use client";

import Link from "next/link";

import { routes } from "@/config/routes";
import { DevTodoChip } from "@/components/shared/dev-todo-chip";

import { useAccountOrders } from "../account-store";

export function OrderReturnView({ orderId }: { orderId: string }) {
  const orders = useAccountOrders();
  const order = orders.find((o) => o.id === orderId) ?? null;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[30px] leading-tight font-extrabold tracking-[-0.03em] text-goplay-ink sm:text-[34px]">
          Return or replace
        </h1>
        <p className="mt-1 text-[14.5px] text-[#4A5B73]">
          Order <strong className="font-bold text-goplay-ink">{orderId}</strong>
          {order ? ` · delivered ${order.deliveredDateLabel ?? ""}` : ""}
        </p>
      </div>

      <div className="rounded-[22px] border border-[#E6ECF2] bg-white p-6">
        <p className="text-[15px] font-extrabold text-goplay-ink">
          Returns flow is waiting on policy confirmation{" "}
          <DevTodoChip label="TODO(client decision)" />
        </p>
        <p className="mt-2 max-w-[560px] text-[14px] leading-relaxed text-[#4A5B73]">
          Once the return window, pickup rules and personalised-item policy are
          confirmed, you will be able to select items, attach photos for faulty
          products, and choose pickup or drop-off right here.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href={routes.public.contact}
            className="inline-flex h-11 items-center rounded-full bg-goplay-ink px-6 text-[13.5px] font-extrabold text-white hover:bg-goplay-blue"
          >
            Ask support about this order
          </Link>
          <Link
            href={routes.public.accountOrderDetail(orderId)}
            className="inline-flex h-11 items-center rounded-full border border-[#DCE3EA] bg-white px-6 text-[13.5px] font-bold text-goplay-ink hover:border-goplay-ink"
          >
            Back to order details
          </Link>
        </div>
      </div>
    </div>
  );
}
