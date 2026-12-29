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
  PersonaliseRow,
  RecentProductEntry,
  ShopProduct,
  ShopSize,
} from "./types";

const MAX_RECENT = 8;
const SAVED_KEY = "gp-saved-for-later";
const SAVED_EVENT = "gp:saved-updated";
const PINCODE_KEY = "gp_pin";

export type CartToastPayload = {
  id: number;
  name: string;
  size?: ShopSize;
  note?: string;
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

function emitCartToast(name: string, size?: ShopSize, note?: string) {
  const payload: CartToastPayload = { id: ++toastSeq, name, size, note };
  toastListeners.forEach((listener) => listener(payload));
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

export function getCartLineId(entry: CartEntry): string {
  if (entry.id) return entry.id;
  return [
    entry.productId,
    entry.colour ?? "",
    entry.size ?? "",
    entry.personalisationNote ?? "",
    entry.engravingText ?? "",
  ].join("|");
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

/* Saved for later (`localStorage` `gp-saved-for-later`) */
const EMPTY_SAVED: CartEntry[] = [];
let cachedSavedRaw: string | null = null;
let cachedSaved: CartEntry[] = EMPTY_SAVED;

function readSavedSnapshot(): CartEntry[] {
  if (typeof window === "undefined") return EMPTY_SAVED;
  try {
    const raw = window.localStorage.getItem(SAVED_KEY);
    if (raw === cachedSavedRaw) return cachedSaved;
    cachedSavedRaw = raw;
    if (!raw) {
      cachedSaved = EMPTY_SAVED;
      return cachedSaved;
    }
    const parsed = JSON.parse(raw);
    cachedSaved = Array.isArray(parsed) ? (parsed as CartEntry[]) : EMPTY_SAVED;
    return cachedSaved;
  } catch {
    return EMPTY_SAVED;
  }
}

function writeSaved(items: CartEntry[]) {
  try {
    window.localStorage.setItem(SAVED_KEY, JSON.stringify(items));
    cachedSavedRaw = null;
    window.dispatchEvent(new Event(SAVED_EVENT));
  } catch {
    // Ignore storage errors
  }
}

function subscribeSaved(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(SAVED_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(SAVED_EVENT, cb);
  };
}

export function useSavedItems(): CartEntry[] {
  return useSyncExternalStore(
    subscribeSaved,
    readSavedSnapshot,
    () => EMPTY_SAVED,
  );
}

export type AddCartOptions = {
  size?: ShopSize;
  quantity?: number;
  colour?: string;
  colourHex?: string;
  image?: string;
  personalisationNote?: string;
  personalisationRows?: readonly PersonaliseRow[];
  logoFileName?: string | null;
  engravingText?: string | null;
  silentToast?: boolean;
};

export function addGuestCartItem(
  product: ShopProduct,
  sizeOrOptions?: ShopSize | AddCartOptions,
): { ok: true } | { ok: false; message: string } {
  const opts: AddCartOptions =
    typeof sizeOrOptions === "string"
      ? { size: sizeOrOptions }
      : (sizeOrOptions ?? {});
  const qtyToAdd = Math.max(1, Math.min(50, opts.quantity ?? 1));
  const hasPersonalisation = Boolean(
    (opts.personalisationRows && opts.personalisationRows.length > 0) ||
      opts.engravingText,
  );

  let stockLeft = 50;
  if (opts.size && product.variants) {
    const variant = product.variants.find((v) => v.size === opts.size);
    if (!variant || variant.stock <= 0) {
      return { ok: false, message: "This size just sold out." };
    }
    stockLeft = variant.stock;
    if (!hasPersonalisation) {
      const existing = readCartSnapshot().find(
        (item) =>
          item.productId === product.id &&
          item.size === opts.size &&
          item.colour === opts.colour &&
          !item.personalisationRows?.length &&
          !item.engravingText,
      );
      if ((existing?.quantity ?? 0) + qtyToAdd > variant.stock) {
        return {
          ok: false,
          message: `Only ${variant.stock} left in this size.`,
        };
      }
    }
  } else if (typeof product.stock === "number") {
    if (product.stock <= 0) {
      return { ok: false, message: "Out of stock." };
    }
    stockLeft = product.stock;
    if (!hasPersonalisation) {
      const existing = readCartSnapshot().find(
        (item) =>
          item.productId === product.id &&
          !item.size &&
          !item.personalisationRows?.length &&
          !item.engravingText,
      );
      if ((existing?.quantity ?? 0) + qtyToAdd > product.stock) {
        return { ok: false, message: `Only ${product.stock} left in stock.` };
      }
    }
  }

  ensureGuestCookie();
  const current = readCartSnapshot();

  // Personalised lines always stay as separate lines (matches spec §6 merge rule).
  const matchIdx = hasPersonalisation
    ? -1
    : current.findIndex(
        (item) =>
          item.productId === product.id &&
          item.size === opts.size &&
          item.colour === opts.colour &&
          !item.personalisationRows?.length &&
          !item.engravingText,
      );

  const next = [...current];
  if (matchIdx >= 0) {
    next[matchIdx] = {
      ...next[matchIdx],
      quantity: next[matchIdx].quantity + qtyToAdd,
      stockLeft,
    };
  } else {
    const id = `ln_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    next.push({
      id,
      productId: product.id,
      slug: product.slug,
      category: product.category,
      categoryLabel: product.categoryLabel,
      typeSlug: product.typeSlug,
      name: product.name,
      image: opts.image ?? product.images[0] ?? "",
      tint: product.tint,
      price: product.price,
      mrp: product.mrp ?? null,
      size: opts.size,
      colour: opts.colour,
      colourHex: opts.colourHex ?? product.colours[0],
      stockLeft,
      personalisationNote: opts.personalisationNote,
      personalisationRows: opts.personalisationRows,
      logoFileName: opts.logoFileName ?? null,
      engravingText: opts.engravingText ?? null,
      quantity: qtyToAdd,
    });
  }
  writeCart(next);

  if (!opts.silentToast) {
    emitCartToast(product.name, opts.size, opts.personalisationNote);
  }
  return { ok: true };
}

export function addGuestCartItemsBatch(
  entries: readonly { product: ShopProduct; size?: ShopSize }[],
): { ok: true } | { ok: false; message: string } {
  if (entries.length === 0) {
    return { ok: false, message: "Select at least one item." };
  }
  for (const entry of entries) {
    const res = addGuestCartItem(entry.product, {
      size: entry.size,
      quantity: 1,
      silentToast: true,
    });
    if (!res.ok) return res;
  }
  emitCartToast(`${entries.length} items added together`);
  return { ok: true };
}

export function updateCartItemQty(lineId: string, nextQty: number) {
  const current = readCartSnapshot();
  const next = current.map((item) => {
    if (getCartLineId(item) !== lineId) return item;
    const cap = item.stockLeft ?? 50;
    return { ...item, quantity: Math.max(1, Math.min(cap, nextQty)) };
  });
  writeCart(next);
}

export function removeCartItem(lineId: string): {
  removed: CartEntry | null;
  index: number;
} {
  const current = readCartSnapshot();
  const index = current.findIndex((item) => getCartLineId(item) === lineId);
  if (index < 0) return { removed: null, index: -1 };
  const removed = current[index];
  writeCart(current.filter((_, idx) => idx !== index));
  return { removed, index };
}

export function restoreCartItem(entry: CartEntry, index: number) {
  const current = readCartSnapshot();
  const next = [...current];
  const insertAt = Math.max(0, Math.min(next.length, index));
  next.splice(insertAt, 0, entry);
  writeCart(next);
}

export function saveItemForLater(lineId: string): {
  moved: CartEntry | null;
  index: number;
} {
  const { removed, index } = removeCartItem(lineId);
  if (!removed) return { moved: null, index: -1 };
  const saved = readSavedSnapshot();
  writeSaved([
    removed,
    ...saved.filter((item) => getCartLineId(item) !== lineId),
  ]);
  return { moved: removed, index };
}

export function moveSavedToCart(lineId: string) {
  const saved = readSavedSnapshot();
  const entry = saved.find((item) => getCartLineId(item) === lineId);
  if (!entry) return;
  writeSaved(saved.filter((item) => getCartLineId(item) !== lineId));
  const current = readCartSnapshot();
  writeCart([entry, ...current]);
}

export function removeSavedItem(lineId: string) {
  const saved = readSavedSnapshot();
  writeSaved(saved.filter((item) => getCartLineId(item) !== lineId));
}

/* Persistent pincode (`localStorage` `gp_pin`, shared across PDP & Cart) */
export function readSavedPincode(): string {
  if (typeof window === "undefined") return "";
  try {
    return (
      window.localStorage.getItem(PINCODE_KEY) ??
      window.sessionStorage.getItem("gp-shop-pincode") ??
      ""
    );
  } catch {
    return "";
  }
}

export function savePincode(pin: string) {
  try {
    if (pin) window.localStorage.setItem(PINCODE_KEY, pin);
    else window.localStorage.removeItem(PINCODE_KEY);
  } catch {
    // Ignore storage errors
  }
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
