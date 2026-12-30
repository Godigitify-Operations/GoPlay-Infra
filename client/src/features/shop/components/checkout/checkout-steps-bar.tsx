"use client";

import Link from "next/link";
import { LuCheck } from "react-icons/lu";

import { routes } from "@/config/routes";
import { cn } from "@/lib/utils";

export type CheckoutStepKey = "login" | "address" | "summary" | "payment";

const STEPS: readonly {
  key: "cart" | CheckoutStepKey;
  num: number;
  label: string;
  href: string;
}[] = [
  { key: "cart", num: 1, label: "Cart", href: routes.public.cart },
  { key: "login", num: 2, label: "Log in", href: routes.public.checkoutLogin },
  {
    key: "address",
    num: 3,
    label: "Address",
    href: routes.public.checkoutAddress,
  },
  {
    key: "summary",
    num: 4,
    label: "Summary",
    href: routes.public.checkoutSummary,
  },
  {
    key: "payment",
    num: 5,
    label: "Payment",
    href: routes.public.checkoutPayment,
  },
];

export function CheckoutStepsBar({ current }: { current: CheckoutStepKey }) {
  const currentIdx = STEPS.findIndex((s) => s.key === current);

  return (
    <ol
      aria-label="Checkout steps"
      className="flex flex-wrap items-center gap-x-2 gap-y-2 text-[13px] font-semibold"
    >
      {STEPS.map((step, idx) => {
        const done = idx < currentIdx;
        const active = idx === currentIdx;

        const inner = (
          <>
            <span
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-full text-[12px] font-extrabold tabular-nums transition-colors duration-200",
                done
                  ? "bg-goplay-green text-white"
                  : active
                    ? "bg-goplay-ink text-white"
                    : "bg-[#E6ECF2] text-[#64748B]",
              )}
            >
              {done ? (
                <LuCheck aria-hidden className="size-4" strokeWidth={2.6} />
              ) : (
                step.num
              )}
            </span>
            <span
              className={cn(
                !active && "hidden sm:inline",
                done
                  ? "text-[#146E00]"
                  : active
                    ? "text-goplay-ink"
                    : "text-[#8A96A5]",
              )}
            >
              {step.label}
            </span>
          </>
        );

        return (
          <li key={step.key} className="flex items-center gap-2">
            {idx > 0 && (
              <span
                aria-hidden="true"
                className={cn(
                  "h-px w-4 sm:w-6",
                  done || active ? "bg-[#CBD5E1]" : "bg-[#E6ECF2]",
                )}
              />
            )}
            {done ? (
              <Link
                href={step.href}
                className="inline-flex items-center gap-1.5 rounded-full hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-goplay-blue"
              >
                {inner}
              </Link>
            ) : (
              <span
                aria-current={active ? "step" : undefined}
                className="inline-flex items-center gap-1.5"
              >
                {inner}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
