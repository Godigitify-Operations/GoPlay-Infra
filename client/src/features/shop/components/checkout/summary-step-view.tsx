"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { LuCheck, LuMapPin, LuTruck } from "react-icons/lu";

import { routes } from "@/config/routes";
import { formatInr } from "@/lib/shop-storage";

import { getCartLineId } from "../../cart-store";
import {
  useCheckoutHydrated,
  useCheckoutState,
} from "../../checkout-store";
import { DevTodoChip } from "../catalogue/dev-todo-chip";
import { CheckoutShell, useCartTotals } from "./checkout-shell";

export function SummaryStepView() {
  const router = useRouter();
  const hydrated = useCheckoutHydrated();
  const state = useCheckoutState();
  const totals = useCartTotals();

  // Route guards: empty cart → /cart, not logged in → /checkout/login, no address → /checkout/address
  useEffect(() => {
    if (!hydrated) return;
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
  }, [hydrated, totals.items.length, state.user, state.chosenAddress, router]);

  if (
    !hydrated ||
    totals.items.length === 0 ||
    !state.user ||
    !state.chosenAddress
  ) {
    return null;
  }

  const addr = state.chosenAddress;

  return (
    <CheckoutShell
      step="summary"
      title="Review your order"
      subtitle="Check everything once before you pay."
      mobileAction={{
        label: "Continue to payment",
        onClick: () => router.push(routes.public.checkoutPayment),
      }}
    >
      <div className="flex flex-col gap-4 rounded-[24px] border border-[#E6ECF2] bg-white p-5 sm:p-7">
        {/* Two small done-boxes with Change links */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-start justify-between gap-3 rounded-[14px] border border-[#EDF1F5] bg-[#F8FAFC] px-4 py-3.5">
            <div className="flex min-w-0 items-start gap-3">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#EEF9EB] text-goplay-green">
                <LuCheck aria-hidden className="size-3.5" strokeWidth={3} />
              </span>
              <div className="min-w-0">
                <p className="text-[14px] font-extrabold text-goplay-ink">
                  {state.user.name} ·{" "}
                  <span className="break-all font-bold">{state.user.email}</span>
                </p>
                <p className="mt-0.5 text-[12.5px] text-[#64748B]">
                  Order updates go to this email.
                </p>
              </div>
            </div>
            <Link
              href={routes.public.checkoutLogin}
              className="shrink-0 text-[13px] font-bold text-goplay-blue hover:underline"
            >
              Change
            </Link>
          </div>

          <div className="flex items-start justify-between gap-3 rounded-[14px] border border-[#EDF1F5] bg-[#F8FAFC] px-4 py-3.5">
            <div className="flex min-w-0 items-start gap-3">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#EEF9EB] text-goplay-green">
                <LuMapPin aria-hidden className="size-3.5" strokeWidth={2.4} />
              </span>
              <div className="min-w-0">
                <p className="text-[14px] font-extrabold text-goplay-ink">
                  Deliver to: {addr.placeName}{" "}
                  <span className="ml-1 rounded bg-[#EEF2F6] px-1.5 py-0.5 align-middle text-[10px] font-extrabold tracking-[0.06em] text-[#4A5B73]">
                    {addr.label}
                  </span>
                </p>
                <p className="mt-0.5 text-[12.5px] text-[#4A5B73]">
                  {addr.line1}
                  {addr.line2 ? `, ${addr.line2}` : ""}, {addr.city},{" "}
                  {addr.state} {addr.pincode}
                </p>
                {state.gst.enabled && state.gst.gstin && (
                  <p className="mt-1 text-[12px] font-semibold text-[#146E00]">
                    GST invoice: {state.gst.businessName} · {state.gst.gstin}
                  </p>
                )}
              </div>
            </div>
            <Link
              href={routes.public.checkoutAddress}
              className="shrink-0 text-[13px] font-bold text-goplay-blue hover:underline"
            >
              Change
            </Link>
          </div>
        </div>

        {/* Green delivery estimate bar */}
        <p className="flex flex-wrap items-center gap-2 rounded-[12px] bg-[#EEF9EB] px-4 py-3 text-[13.5px] font-bold text-[#146E00]">
          <LuTruck aria-hidden className="size-4 shrink-0" />
          <span>Estimated delivery:</span>
          <DevTodoChip label="TODO courier rules" />
        </p>

        {/* Yellow made-to-order spelling check */}
        {totals.hasPersonalised && (
          <p className="rounded-[12px] bg-[#FFF8DB] px-4 py-3 text-[13px] leading-snug font-medium text-[#6B4F00]">
            Made to order: {totals.personalisedNames.join(" and ")}. Printing
            starts after payment, so check names and spelling now.
          </p>
        )}

        {/* Item rows */}
        <ul className="divide-y divide-[#EDF1F5]">
          {totals.items.map((item) => {
            const detailParts: string[] = [];
            if (item.colour) detailParts.push(item.colour);
            if (item.personalisationRows?.length) {
              const list = item.personalisationRows
                .map((r) => `${r.name} ${r.number}`)
                .join(", ");
              detailParts.push(
                `${item.personalisationRows.length} shirts with names (${list})`,
              );
              if (item.logoFileName) detailParts.push("logo");
            } else if (item.engravingText) {
              detailParts.push(`Engraving: ${item.engravingText}`);
            } else {
              if (item.size) detailParts.push(`Size ${item.size}`);
              detailParts.push(`Qty ${item.quantity}`);
            }

            return (
              <li
                key={getCartLineId(item)}
                className="flex items-center gap-3.5 py-4 first:pt-2"
              >
                <div
                  style={{ backgroundColor: item.tint ?? "#F5F7FA" }}
                  className="relative size-[56px] shrink-0 overflow-hidden rounded-[12px] border border-[#EDF1F5]"
                >
                  <Image
                    src={item.image || "/images/photos/trophy-cup.webp"}
                    alt={item.name}
                    fill
                    sizes="56px"
                    className="object-contain p-1.5"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[14.5px] font-extrabold text-goplay-ink">
                    {item.name}
                  </p>
                  <p className="mt-0.5 text-[12.5px] text-[#4A5B73]">
                    {detailParts.join(" · ")}
                  </p>
                </div>
                <span className="shrink-0 text-[15px] font-extrabold text-goplay-ink tabular-nums">
                  {formatInr(item.price * item.quantity)}
                </span>
              </li>
            );
          })}
        </ul>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-4 pt-2">
          <button
            type="button"
            onClick={() => router.push(routes.public.checkoutPayment)}
            className="inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-full bg-goplay-ink px-7 text-[14.5px] font-extrabold text-white transition-colors hover:bg-goplay-blue sm:w-fit"
          >
            Continue to payment
          </button>
          <Link
            href={routes.public.cart}
            className="mx-auto text-[13.5px] font-bold text-goplay-blue hover:underline sm:mx-0"
          >
            Edit cart
          </Link>
        </div>
      </div>
    </CheckoutShell>
  );
}
