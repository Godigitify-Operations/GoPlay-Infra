"use client";

import { useSyncExternalStore } from "react";

import {
  CART_EVENT,
  CART_KEY,
  GUEST_COOKIE,
  RECENT_EVENT,
  RECENT_KEY,
} from "@/lib/shop-storage";

import type {
  CartEntry,
  RecentProductEntry,
  ShopProduct,
  ShopSize,
} from "./types";

const MAX_RECENT = 8;

export type CartToastPayload = {
  id: number;
  name: string;
  size?: ShopSize;
};

type ToastListener = (payload: CartToastPayload) => void;
const toastListeners = new Set<ToastListener>();
let toastSeq = 0;

export function subscribeCartToast(listener: ToastListener): () => void {
  toastListeners.add(listener);
  return () => {
    toastListeners.delete(listener);
  };
}

function ensureGuestCookie() {
  if (typeof document === "undefined") return;
  if (document.cookie.includes(`${GUEST_COOKIE}=`)) return;
  const id =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `g-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  document.cookie = `${GUEST_COOKIE}=${encodeURIComponent(id)}; Path=/; Max-Age=${60 * 60 * 24 * 30}; SameSite=Lax`;
}

const EMPTY_CART: CartEntry[] = [];
let cachedCartRaw: string | null = null;
let cachedCart: CartEntry[] = EMPTY_CART;

function readCartSnapshot(): CartEntry[] {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    if (raw === cachedCartRaw) return cachedCart;
    cachedCartRaw = raw;
    if (!raw) {
      cachedCart = EMPTY_CART;
      return cachedCart;
    }
    const parsed = JSON.parse(raw);
    cachedCart = Array.isArray(parsed) ? (parsed as CartEntry[]) : EMPTY_CART;
    return cachedCart;
  } catch {
    return EMPTY_CART;
  }
}

function writeCart(items: CartEntry[]) {
  try {
    window.localStorage.setItem(CART_KEY, JSON.stringify(items));
    cachedCartRaw = null;
    window.dispatchEvent(new Event(CART_EVENT));
  } catch {
    // Ignore storage errors
  }
}

function subscribeCart(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(CART_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CART_EVENT, cb);
  };
}

export function useCartItems(): CartEntry[] {
  return useSyncExternalStore(subscribeCart, readCartSnapshot, () => EMPTY_CART);
}

export function useCartCount(): number {
  const items = useCartItems();
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function addGuestCartItem(
  product: ShopProduct,
  size?: ShopSize,
): { ok: true } | { ok: false; message: string } {
  // Mock stock check before adding.
  if (size && product.variants) {
    const variant = product.variants.find((v) => v.size === size);
    if (!variant || variant.stock <= 0) {
      return { ok: false, message: "This size just sold out." };
    }
    const existing = readCartSnapshot().find(
      (item) => item.productId === product.id && item.size === size,
    );
    if ((existing?.quantity ?? 0) + 1 > variant.stock) {
      return {
        ok: false,
        message: `Only ${variant.stock} left in this size.`,
      };
    }
  } else if (typeof product.stock === "number") {
    if (product.stock <= 0) {
      return { ok: false, message: "Out of stock." };
    }
    const existing = readCartSnapshot().find(
      (item) => item.productId === product.id && !item.size,
    );
    if ((existing?.quantity ?? 0) + 1 > product.stock) {
      return { ok: false, message: `Only ${product.stock} left in stock.` };
    }
  }

  ensureGuestCookie();
  const current = readCartSnapshot();
  const matchIdx = current.findIndex(
    (item) => item.productId === product.id && item.size === size,
  );
  const next = [...current];
  if (matchIdx >= 0) {
    next[matchIdx] = {
      ...next[matchIdx],
      quantity: next[matchIdx].quantity + 1,
    };
  } else {
    next.push({
      productId: product.id,
      slug: product.slug,
      category: product.category,
      name: product.name,
      image: product.images[0] ?? "",
      price: product.price,
      size,
      quantity: 1,
    });
  }
  writeCart(next);

  const payload: CartToastPayload = {
    id: ++toastSeq,
    name: product.name,
    size,
  };
  toastListeners.forEach((listener) => listener(payload));
  return { ok: true };
}

/* Recently viewed products (localStorage `gp-recent-products`, max 8). */
const EMPTY_RECENT: RecentProductEntry[] = [];
let cachedRecentRaw: string | null = null;
let cachedRecent: RecentProductEntry[] = EMPTY_RECENT;

function readRecentSnapshot(): RecentProductEntry[] {
  if (typeof window === "undefined") return EMPTY_RECENT;
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    if (raw === cachedRecentRaw) return cachedRecent;
    cachedRecentRaw = raw;
    if (!raw) {
      cachedRecent = EMPTY_RECENT;
      return cachedRecent;
    }
    const parsed = JSON.parse(raw);
    cachedRecent = Array.isArray(parsed)
      ? (parsed as RecentProductEntry[]).slice(0, MAX_RECENT)
      : EMPTY_RECENT;
    return cachedRecent;
  } catch {
    return EMPTY_RECENT;
  }
}

function subscribeRecent(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(RECENT_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(RECENT_EVENT, cb);
  };
}

export function useRecentlyViewed(): RecentProductEntry[] {
  return useSyncExternalStore(
    subscribeRecent,
    readRecentSnapshot,
    () => EMPTY_RECENT,
  );
}

export function recordRecentlyViewed(product: ShopProduct) {
  try {
    const prev = readRecentSnapshot();
    const entry: RecentProductEntry = {
      slug: product.slug,
      category: product.category,
      name: product.name,
      image: product.images[0] ?? "",
      price: product.price,
      purchaseEligibility: product.purchaseEligibility,
    };
    const next = [
      entry,
      ...prev.filter((item) => item.slug !== product.slug),
    ].slice(0, MAX_RECENT);
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    cachedRecentRaw = null;
    window.dispatchEvent(new Event(RECENT_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function clearRecentlyViewed() {
  try {
    window.localStorage.removeItem(RECENT_KEY);
    cachedRecentRaw = null;
    window.dispatchEvent(new Event(RECENT_EVENT));
  } catch {
    // Ignore storage errors
  }
}
