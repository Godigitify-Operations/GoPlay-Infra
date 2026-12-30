"use client";

import { useSyncExternalStore } from "react";

import { evaluateCouponRule } from "@/lib/shop-coupons";
import { CART_EVENT, CART_KEY } from "@/lib/shop-storage";

import type {
  GstDetails,
  SavedAddress,
} from "./components/checkout/address-step";
import { SAMPLE_ADDRESSES } from "./components/checkout/address-step";
import type { PaymentMethodKey } from "./components/checkout/pay-button";
import type { CartEntry } from "./types";

const CHECKOUT_KEY = "gp-checkout-state";
const CHECKOUT_EVENT = "gp:checkout-updated";
const ORDERS_KEY = "gp-placed-orders";
const ORDERS_EVENT = "gp:orders-updated";

export type CheckoutUser = {
  email: string;
  name: string;
};

export type CheckoutState = {
  user: CheckoutUser | null;
  addresses: SavedAddress[];
  selectedAddressId: string;
  chosenAddress: SavedAddress | null;
  gst: GstDetails;
  appliedCouponCode: string | null;
  paymentMethod: PaymentMethodKey;
};

export type PlacedOrderStatus = "paid" | "cod" | "confirming" | "failed";

export type PlacedOrder = {
  id: string;
  status: PlacedOrderStatus;
  createdAt: string;
  user: CheckoutUser;
  address: SavedAddress;
  gst: GstDetails;
  paymentMethod: PaymentMethodKey;
  paymentSubMethod?: string | null;
  paymentRef?: string | null;
  items: CartEntry[];
  totalQty: number;
  itemsMrp: number;
  mrpDiscount: number;
  couponCode: string | null;
  couponAmount: number;
  finalTotal: number;
  isSample?: boolean;
};

const DEFAULT_CHECKOUT_STATE: CheckoutState = {
  user: null,
  addresses: SAMPLE_ADDRESSES,
  selectedAddressId: SAMPLE_ADDRESSES[0].id,
  chosenAddress: null,
  gst: { enabled: false, gstin: "", businessName: "" },
  appliedCouponCode: null,
  paymentMethod: "upi",
};

let cachedCheckoutRaw: string | null = null;
let cachedCheckout: CheckoutState = DEFAULT_CHECKOUT_STATE;

function readCheckoutSnapshot(): CheckoutState {
  if (typeof window === "undefined") return DEFAULT_CHECKOUT_STATE;
  try {
    const raw = window.sessionStorage.getItem(CHECKOUT_KEY);
    if (raw === cachedCheckoutRaw) return cachedCheckout;
    cachedCheckoutRaw = raw;
    if (!raw) {
      cachedCheckout = DEFAULT_CHECKOUT_STATE;
      return cachedCheckout;
    }
    const parsed = JSON.parse(raw) as Partial<CheckoutState>;
    cachedCheckout = {
      ...DEFAULT_CHECKOUT_STATE,
      ...parsed,
      addresses:
        Array.isArray(parsed.addresses) && parsed.addresses.length > 0
          ? parsed.addresses
          : SAMPLE_ADDRESSES,
      gst: parsed.gst ?? DEFAULT_CHECKOUT_STATE.gst,
    };
    return cachedCheckout;
  } catch {
    return DEFAULT_CHECKOUT_STATE;
  }
}

function writeCheckoutState(next: CheckoutState) {
  try {
    const raw = JSON.stringify(next);
    window.sessionStorage.setItem(CHECKOUT_KEY, raw);
    cachedCheckoutRaw = raw;
    cachedCheckout = next;
    window.dispatchEvent(new Event(CHECKOUT_EVENT));
  } catch {
    // Ignore storage errors
  }
}

function subscribeCheckout(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(CHECKOUT_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CHECKOUT_EVENT, cb);
  };
}

export function useCheckoutState(): CheckoutState {
  return useSyncExternalStore(
    subscribeCheckout,
    readCheckoutSnapshot,
    () => DEFAULT_CHECKOUT_STATE,
  );
}

export function getCheckoutState(): CheckoutState {
  return readCheckoutSnapshot();
}

export function updateCheckoutState(
  updater: Partial<CheckoutState> | ((prev: CheckoutState) => CheckoutState),
) {
  const prev = readCheckoutSnapshot();
  const next =
    typeof updater === "function" ? updater(prev) : { ...prev, ...updater };
  writeCheckoutState(next);
}

export function setStoredCouponCode(code: string | null) {
  updateCheckoutState({ appliedCouponCode: code });
}

export function clearCartAfterOrder() {
  try {
    window.localStorage.removeItem(CART_KEY);
    window.dispatchEvent(new Event(CART_EVENT));
    // Also clear applied coupon once the order is placed.
    updateCheckoutState({ appliedCouponCode: null });
  } catch {
    // Ignore storage errors
  }
}

/** Sample coupon resolver (single source of truth shared with /cart). */
export function evaluateSampleCoupon(
  code: string | null,
  subtotalPaise: number,
): { code: string; amount: number } | null {
  return evaluateCouponRule(code, subtotalPaise);
}

/* Placed orders snapshot (`localStorage` `gp-placed-orders`) */
const EMPTY_ORDERS: Record<string, PlacedOrder> = {};
let cachedOrdersRaw: string | null = null;
let cachedOrders: Record<string, PlacedOrder> = EMPTY_ORDERS;

function readOrdersSnapshot(): Record<string, PlacedOrder> {
  if (typeof window === "undefined") return EMPTY_ORDERS;
  try {
    const raw = window.localStorage.getItem(ORDERS_KEY);
    if (raw === cachedOrdersRaw) return cachedOrders;
    cachedOrdersRaw = raw;
    if (!raw) {
      cachedOrders = EMPTY_ORDERS;
      return cachedOrders;
    }
    const parsed = JSON.parse(raw) as Record<string, PlacedOrder>;
    cachedOrders = parsed && typeof parsed === "object" ? parsed : EMPTY_ORDERS;
    return cachedOrders;
  } catch {
    return EMPTY_ORDERS;
  }
}

function subscribeOrders(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(ORDERS_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(ORDERS_EVENT, cb);
  };
}

export function usePlacedOrder(orderId: string): PlacedOrder | null {
  const orders = useSyncExternalStore(
    subscribeOrders,
    readOrdersSnapshot,
    () => EMPTY_ORDERS,
  );
  return orders[orderId] ?? null;
}

export function savePlacedOrder(order: PlacedOrder) {
  try {
    const current = readOrdersSnapshot();
    const next = { ...current, [order.id]: order };
    const raw = JSON.stringify(next);
    window.localStorage.setItem(ORDERS_KEY, raw);
    cachedOrdersRaw = raw;
    cachedOrders = next;
    window.dispatchEvent(new Event(ORDERS_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function generateOrderId(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const num = String(Math.floor(10000 + Math.random() * 89999));
  return `GP-${yy}${mm}-${num}`;
}

export function useCheckoutHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}
