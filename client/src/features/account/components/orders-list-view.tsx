"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { LuSearch } from "react-icons/lu";

import { routes } from "@/config/routes";
import { addGuestCartEntry } from "@/lib/guest-cart";
import type { ShopProduct } from "@/lib/shop-types";
import { cn } from "@/lib/utils";

import {
  cancelAccountOrder,
  useAccountOrders,
  type AccountOrderRecord,
} from "../account-store";
import { CancelOrderDialog } from "./cancel-order-dialog";
import { OrderCard } from "./order-card";

type OrderTabKey = "all" | "open" | "delivered" | "cancelled";

const TABS: readonly { key: OrderTabKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "open", label: "In progress" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled and returns" },
];

const TIME_OPTIONS = [
  { value: "6m", label: "Last 6 months" },
  { value: "2026", label: "2026" },
  { value: "2025", label: "2025" },
  { value: "all", label: "All" },
] as const;

type OrdersListViewProps = {
  catalogueProducts: readonly ShopProduct[];
};

export function OrdersListView({ catalogueProducts }: OrdersListViewProps) {
  const orders = useAccountOrders();
  const [tab, setTab] = useState<OrderTabKey>("all");
  const [query, setQuery] = useState("");
  const [timeFilter, setTimeFilter] = useState<string>("6m");
  const [visibleCount, setVisibleCount] = useState(10);

  const [cancelTarget, setCancelTarget] = useState<AccountOrderRecord | null>(
    null,
  );
  const [refundOrder, setRefundOrder] = useState<AccountOrderRecord | null>(
    null,
  );
  const [notice, setNotice] = useState<string | null>(null);

  function showNotice(msg: string) {
    setNotice(msg);
    window.setTimeout(() => setNotice((curr) => (curr === msg ? null : curr)), 3400);
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sixMonthsAgo = new Date("2026-06-29T00:00:00Z").getTime();

    return orders.filter((order) => {
      if (tab === "open") {
        if (
          order.lifecycle !== "paid" &&
          order.lifecycle !== "cod" &&
          order.lifecycle !== "packed" &&
          order.lifecycle !== "shipped"
        ) {
          return false;
        }
      } else if (tab === "delivered") {
        if (order.lifecycle !== "delivered") return false;
      } else if (tab === "cancelled") {
        if (order.lifecycle !== "cancelled") return false;
      }

      const year = new Date(order.createdAt).getFullYear();
      const ts = new Date(order.createdAt).getTime();
      if (timeFilter === "6m" && ts < sixMonthsAgo) return false;
      if (timeFilter === "2026" && year !== 2026) return false;
      if (timeFilter === "2025" && year !== 2025) return false;

      if (q) {
        const matchId = order.id.toLowerCase().includes(q);
        const matchItem = order.items.some((i) =>
          i.name.toLowerCase().includes(q),
        );
        if (!matchId && !matchItem) return false;
      }
      return true;
    });
  }, [orders, tab, query, timeFilter]);

  const shown = filtered.slice(0, visibleCount);
  const hasMore = filtered.length > visibleCount;

  function handleBuyAgain(order: AccountOrderRecord) {
    let added = 0;
    for (const item of order.items) {
      const catProduct = catalogueProducts.find(
        (p) => p.slug === item.slug || p.id === item.productId,
      );
      if (!catProduct) continue;
      const defaultSize =
        item.size ?? catProduct.variants?.find((v) => v.stock > 0)?.size;
      const res = addGuestCartEntry(catProduct, {
        size: defaultSize,
        quantity: 1,
      });
      if (res.ok) added += 1;
    }
    showNotice(
      added > 0
        ? `Added ${added} ${added === 1 ? "item" : "items"} from ${order.id} to your cart.`
        : "These items are currently unavailable online.",
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[30px] leading-tight font-extrabold tracking-[-0.03em] text-goplay-ink sm:text-[34px]">
          My orders
        </h1>
        <p className="mt-1 text-[14.5px] text-[#4A5B73]">
          Every order you placed, newest first.
        </p>
      </div>

      {/* Toolbar: Tabs + Search + Time filter */}
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div
          role="tablist"
          aria-label="Filter orders by status"
          className="flex items-center gap-2 overflow-x-auto pb-1 xl:pb-0"
        >
          {TABS.map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setTab(t.key);
                  setVisibleCount(10);
                }}
                className={cn(
                  "h-10 shrink-0 cursor-pointer rounded-full border px-4 text-[13px] font-bold transition-colors duration-200",
                  active
                    ? "border-goplay-ink bg-goplay-ink text-white"
                    : "border-[#DCE3EA] bg-white text-goplay-ink hover:border-goplay-ink",
                )}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5">
          <label className="flex h-10 flex-1 items-center gap-2 rounded-full border border-[#DCE3EA] bg-white px-3.5 focus-within:border-goplay-blue sm:max-w-[260px]">
            <LuSearch aria-hidden className="size-4 shrink-0 text-[#8A96A5]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by product or order no."
              aria-label="Search orders by product or order number"
              className="w-full bg-transparent text-[13px] text-goplay-ink outline-none placeholder:text-[#8A96A5]"
            />
          </label>

          <select
            aria-label="Filter orders by time"
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
            className="h-10 shrink-0 cursor-pointer rounded-full border border-[#DCE3EA] bg-white px-3.5 text-[13px] font-bold text-goplay-ink outline-none focus:border-goplay-blue"
          >
            {TIME_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {notice && (
        <p
          role="status"
          className="rounded-[12px] bg-[#EEF9EB] px-4 py-2.5 text-[13px] font-bold text-[#146E00]"
        >
          {notice}
        </p>
      )}

      {refundOrder && (
        <div className="flex items-start justify-between gap-3 rounded-[16px] border border-[#DCE3EA] bg-[#F8FAFC] p-4 text-[13.5px] text-goplay-ink">
          <div>
            <p className="font-extrabold">Refund details · {refundOrder.id}</p>
            <p className="mt-0.5 text-[#4A5B73]">
              {refundOrder.refundSummary ??
                "Refund processed back to your original payment method."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRefundOrder(null)}
            className="cursor-pointer text-[12.5px] font-bold text-goplay-blue hover:underline"
          >
            Close
          </button>
        </div>
      )}

      {/* List or Empty state */}
      {orders.length === 0 ? (
        <div className="rounded-[20px] border border-[#E6ECF2] bg-white px-6 py-16 text-center">
          <h2 className="text-[20px] font-extrabold text-goplay-ink">
            You haven&apos;t ordered yet.
          </h2>
          <p className="mt-1.5 text-[14px] text-[#64748B]">
            Team jerseys, trophies and classroom furniture will appear here.
          </p>
          <Link
            href={routes.public.shop}
            className="mt-5 inline-flex h-11 items-center rounded-full bg-goplay-green px-6 text-[14px] font-extrabold text-white hover:bg-[#157A00]"
          >
            Start shopping
          </Link>
        </div>
      ) : shown.length === 0 ? (
        <div className="rounded-[20px] border border-[#E6ECF2] bg-white px-6 py-16 text-center">
          <h2 className="text-[18px] font-extrabold text-goplay-ink">
            No orders here yet.
          </h2>
          <p className="mt-1 text-[13.5px] text-[#64748B]">
            Try changing the tab, search text or time filter.
          </p>
        </div>
      ) : (
        <div key={`${tab}-${timeFilter}`} className="acc-tab-fade flex flex-col gap-4">
          {shown.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onCancel={(o) => setCancelTarget(o)}
              onBuyAgain={handleBuyAgain}
              onViewRefund={(o) => setRefundOrder(o)}
              onInvoiceNotice={() =>
                showNotice(
                  order.canInvoice
                    ? `Invoice for ${order.id} will download once the API is connected.`
                    : "Invoice becomes available once packed.",
                )
              }
            />
          ))}

          {hasMore && (
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + 10)}
              className="mx-auto mt-2 inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-[#DCE3EA] bg-white px-7 text-[13.5px] font-bold text-goplay-ink hover:border-goplay-ink"
            >
              Show more
            </button>
          )}
        </div>
      )}

      <CancelOrderDialog
        open={Boolean(cancelTarget)}
        orderId={cancelTarget?.id ?? ""}
        hasPersonalised={Boolean(
          cancelTarget?.items.some(
            (i) => i.personalisationRows?.length || i.engravingText,
          ),
        )}
        paymentMethodLabel={cancelTarget?.paymentSubMethod ?? "payment method"}
        onClose={() => setCancelTarget(null)}
        onConfirm={(reason) => {
          if (!cancelTarget) return;
          cancelAccountOrder(cancelTarget.id, reason);
          showNotice(`Order ${cancelTarget.id} cancelled.`);
          setCancelTarget(null);
        }}
      />
    </div>
  );
}
