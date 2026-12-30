"use client";

import { CART_EVENT, CART_KEY, GUEST_COOKIE } from "@/lib/shop-storage";
import type {
  CartEntry,
  PersonaliseRow,
  ShopProduct,
  ShopSize,
} from "@/lib/shop-types";

const PINCODE_KEY = "gp_pin";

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

function ensureGuestCookie() {
  if (typeof document === "undefined") return;
  if (document.cookie.includes(`${GUEST_COOKIE}=`)) return;
  const id =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `g-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  document.cookie = `${GUEST_COOKIE}=${encodeURIComponent(id)}; Path=/; Max-Age=${60 * 60 * 24 * 30}; SameSite=Lax`;
}

function readRawCart(): CartEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartEntry[]) : [];
  } catch {
    return [];
  }
}

export type AddGuestCartOptions = {
  size?: ShopSize;
  quantity?: number;
  colour?: string;
  colourHex?: string;
  image?: string;
  personalisationNote?: string;
  personalisationRows?: readonly PersonaliseRow[];
  logoFileName?: string | null;
  engravingText?: string | null;
};

/** Shared guest-cart add primitive reusable by shop and account features. */
export function addGuestCartEntry(
  product: ShopProduct,
  opts: AddGuestCartOptions = {},
): { ok: true } | { ok: false; message: string } {
  const qtyToAdd = Math.max(1, Math.min(50, opts.quantity ?? 1));
  const hasPersonalisation = Boolean(
    (opts.personalisationRows && opts.personalisationRows.length > 0) ||
      opts.engravingText,
  );
  const current = readRawCart();

  let stockLeft = 50;
  if (opts.size && product.variants) {
    const variant = product.variants.find((v) => v.size === opts.size);
    if (!variant || variant.stock <= 0) {
      return { ok: false, message: "This size just sold out." };
    }
    stockLeft = variant.stock;
    if (!hasPersonalisation) {
      const existing = current.find(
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
  }

  ensureGuestCookie();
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

  try {
    window.localStorage.setItem(CART_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(CART_EVENT));
  } catch {
    // Ignore storage errors
  }
  return { ok: true };
}

export function savePincodeShared(pin: string) {
  try {
    if (pin) window.localStorage.setItem(PINCODE_KEY, pin);
    else window.localStorage.removeItem(PINCODE_KEY);
  } catch {
    // Ignore storage errors
  }
}
