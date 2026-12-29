"use client";

import Link from "next/link";
import { useState } from "react";
import {
  LuBanknote,
  LuBuilding2,
  LuCreditCard,
  LuLoaderCircle,
  LuLock,
  LuShieldCheck,
  LuSmartphone,
} from "react-icons/lu";

import { routes } from "@/config/routes";
import { formatInr } from "@/lib/shop-storage";
import { cn } from "@/lib/utils";

import { DevTodoChip } from "../catalogue/dev-todo-chip";

export type PaymentMethodKey = "upi" | "card" | "netbanking" | "cod";

const PAYMENT_OPTIONS: readonly {
  key: PaymentMethodKey;
  label: string;
  desc: string;
  Icon: React.ElementType;
}[] = [
  {
    key: "upi",
    label: "UPI",
    desc: "Any UPI app. Pay by QR or UPI ID.",
    Icon: LuSmartphone,
  },
  {
    key: "card",
    label: "Card",
    desc: "Credit or debit card.",
    Icon: LuCreditCard,
  },
  {
    key: "netbanking",
    label: "Net banking",
    desc: "All major banks.",
    Icon: LuBuilding2,
  },
  {
    key: "cod",
    label: "Cash on delivery",
    desc: "Pay when it arrives.",
    Icon: LuBanknote,
  },
];

type PayButtonProps = {
  method: PaymentMethodKey;
  onChangeMethod: (next: PaymentMethodKey) => void;
  totalPaise: number;
  hasPersonalised: boolean;
  onOpenOnlinePayment: (method: "upi" | "card" | "netbanking") => void;
  onPlaceCodOrder: () => void;
  submitting?: boolean;
  firstFieldRef?: React.RefObject<HTMLInputElement | null>;
};

export function PayButton({
  method,
  onChangeMethod,
  totalPaise,
  hasPersonalised,
  onOpenOnlinePayment,
  onPlaceCodOrder,
  submitting = false,
  firstFieldRef,
}: PayButtonProps) {
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [termsError, setTermsError] = useState<string | null>(null);

  const isCod = method === "cod";

  function handleSubmit() {
    setTermsError(null);
    if (!termsAccepted) {
      setTermsError("Tick the box to agree first.");
      return;
    }
    if (submitting) return;
    if (method === "cod") {
      onPlaceCodOrder();
    } else {
      onOpenOnlinePayment(method);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <fieldset className="flex flex-col gap-2.5">
        <legend className="sr-only">Choose payment method</legend>
        {PAYMENT_OPTIONS.map((opt, idx) => {
          const active = method === opt.key;
          const Icon = opt.Icon;
          return (
            <label
              key={opt.key}
              className={cn(
                "flex cursor-pointer items-center gap-3.5 rounded-[16px] border-2 p-4 transition-colors",
                active
                  ? "border-goplay-blue bg-[#F5F8FF]"
                  : "border-[#E3E9EF] bg-white hover:border-[#CBD5E1]",
              )}
            >
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-[#EEF2F6] text-goplay-ink"
              >
                <Icon className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[14.5px] font-extrabold text-goplay-ink">
                  {opt.label}
                </p>
                <p className="text-[12.5px] text-[#4A5B73]">{opt.desc}</p>
              </div>
              <input
                ref={idx === 0 ? firstFieldRef : undefined}
                type="radio"
                name="payment-method"
                checked={active}
                onChange={() => onChangeMethod(opt.key)}
                className="size-4.5 shrink-0 accent-goplay-blue"
              />
            </label>
          );
        })}
      </fieldset>

      {/* Method-specific note */}
      {isCod ? (
        <p className="co-step-in rounded-[12px] bg-[#FFF8DB] px-3.5 py-2.5 text-[12.5px] leading-snug text-[#6B4F00]">
          COD fee <DevTodoChip label="TODO" />
          {hasPersonalised && (
            <>
              {" "}
              · Made-to-order items may need part payment first{" "}
              <DevTodoChip label="TODO client decision" />
            </>
          )}
        </p>
      ) : (
        <p className="co-step-in flex items-start gap-2 rounded-[12px] bg-goplay-paper px-3.5 py-2.5 text-[12.5px] leading-snug text-[#4A5B73]">
          <LuShieldCheck
            aria-hidden
            className="mt-0.5 size-4 shrink-0 text-goplay-green"
          />
          <span>
            You pay on the payment partner&apos;s secure screen{" "}
            <DevTodoChip label="TODO: Razorpay?" />. We never see or store card
            numbers.
          </span>
        </p>
      )}

      {/* Required Terms checkbox */}
      <div>
        <label className="flex cursor-pointer items-start gap-2.5 text-[13px] text-goplay-ink">
          <input
            type="checkbox"
            checked={termsAccepted}
            aria-describedby={termsError ? "co-terms-error" : undefined}
            onChange={(e) => {
              setTermsAccepted(e.target.checked);
              if (e.target.checked) setTermsError(null);
            }}
            className="mt-0.5 size-4 rounded border-[#CBD5E1] accent-goplay-ink"
          />
          <span>
            I agree to the{" "}
            <Link
              href={routes.public.terms}
              target="_blank"
              className="font-bold text-goplay-blue hover:underline"
            >
              Terms
            </Link>
            ,{" "}
            <Link
              href={routes.public.shippingReturns}
              target="_blank"
              className="font-bold text-goplay-blue hover:underline"
            >
              Shipping and returns
            </Link>{" "}
            and{" "}
            <Link
              href={routes.public.privacy}
              target="_blank"
              className="font-bold text-goplay-blue hover:underline"
            >
              Privacy policy
            </Link>
            .
          </span>
        </label>
        {termsError && (
          <p
            id="co-terms-error"
            role="alert"
            className="mt-1.5 text-[12px] font-bold text-goplay-red"
          >
            {termsError}
          </p>
        )}
      </div>

      <button
        type="button"
        id="co-pay-submit"
        disabled={submitting}
        onClick={handleSubmit}
        className="inline-flex h-[54px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-goplay-green px-6 text-[15.5px] font-extrabold text-white transition-colors hover:bg-[#157A00] disabled:cursor-wait disabled:opacity-80 sm:w-fit sm:min-w-[260px]"
      >
        {submitting ? (
          <>
            <LuLoaderCircle aria-hidden className="size-4.5 animate-spin" />
            <span>Placing order…</span>
          </>
        ) : (
          <>
            <LuLock aria-hidden className="size-4" />
            <span>
              {isCod
                ? `Place order · ${formatInr(totalPaise)}`
                : `Pay ${formatInr(totalPaise)}`}
            </span>
          </>
        )}
      </button>
    </div>
  );
}
