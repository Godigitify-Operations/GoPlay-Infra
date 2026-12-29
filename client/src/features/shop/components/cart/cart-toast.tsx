"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LuCheck, LuX } from "react-icons/lu";

import { routes } from "@/config/routes";

import { subscribeCartToast, type CartToastPayload } from "../../cart-store";

export function CartToast() {
  const [toast, setToast] = useState<CartToastPayload | null>(null);

  useEffect(() => {
    let timer = 0;
    const unsubscribe = subscribeCartToast((payload) => {
      setToast(payload);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setToast(null), 4000);
    });
    return () => {
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-[64px] right-4 left-4 z-[80] mx-auto max-w-[360px] rounded-[16px] border border-[#DCE6DA] bg-white p-3.5 text-[#142438] shadow-[0_20px_44px_-16px_rgba(20,36,56,0.28)] sm:left-auto sm:mx-0 sm:w-[340px] lg:top-[74px] lg:right-6"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-[#E8F5E3] text-[#1B9800]"
        >
          <LuCheck className="size-4" strokeWidth={2.5} />
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-bold text-[#142438]">
            Added to cart
          </p>
          <p className="mt-0.5 truncate text-[12.5px] text-[#4A5B73]">
            {toast.name}
            {toast.size ? ` · Size ${toast.size}` : ""}
          </p>
          <Link
            href={routes.public.cart}
            onClick={() => setToast(null)}
            className="mt-2 inline-flex h-8 items-center rounded-full bg-[#142438] px-3.5 text-[12px] font-bold text-white transition-colors hover:bg-[#0033B8]"
          >
            View cart
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setToast(null)}
          aria-label="Close notification"
          className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#64748B] hover:bg-[#F2F5F9] hover:text-[#142438]"
        >
          <LuX aria-hidden className="size-3.5" />
        </button>
      </div>
    </div>
  );
}
