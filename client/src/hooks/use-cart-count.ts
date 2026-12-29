"use client";

import { useSyncExternalStore } from "react";

import { CART_EVENT, CART_KEY } from "@/lib/shop-storage";

let cachedRaw: string | null = null;
let cachedCount = 0;

function readCartCountSnapshot(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    if (raw === cachedRaw) return cachedCount;
    cachedRaw = raw;
    if (!raw) {
      cachedCount = 0;
      return 0;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      cachedCount = 0;
      return 0;
    }
    cachedCount = parsed.reduce((sum: number, item) => {
      const qty =
        item && typeof item === "object" && "quantity" in item
          ? Number((item as { quantity?: unknown }).quantity)
          : 0;
      return sum + (Number.isFinite(qty) && qty > 0 ? qty : 0);
    }, 0);
    return cachedCount;
  } catch {
    return 0;
  }
}

function subscribeCartCount(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(CART_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CART_EVENT, cb);
  };
}

/** Shared client hook for reading the live guest cart badge count. */
export function useCartCount(): number {
  return useSyncExternalStore(
    subscribeCartCount,
    readCartCountSnapshot,
    () => 0,
  );
}
