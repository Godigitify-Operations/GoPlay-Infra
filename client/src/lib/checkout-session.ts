"use client";

import { useSyncExternalStore } from "react";

import {
  SAMPLE_ADDRESSES,
  type CheckoutUser,
  type GstDetails,
  type PaymentMethodKey,
  type SavedAddress,
} from "./shop-types";

export const CHECKOUT_KEY = "gp-checkout-state";
export const CHECKOUT_EVENT = "gp:checkout-updated";

export type CheckoutState = {
  user: CheckoutUser | null;
  addresses: SavedAddress[];
  selectedAddressId: string;
  chosenAddress: SavedAddress | null;
  gst: GstDetails;
  appliedCouponCode: string | null;
  paymentMethod: PaymentMethodKey;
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

/** True when a customer session exists (used to enforce PRD S2 login before Add to cart). */
export function isCustomerLoggedIn(): boolean {
  return Boolean(readCheckoutSnapshot().user?.email);
}

export function updateCheckoutState(
  updater: Partial<CheckoutState> | ((prev: CheckoutState) => CheckoutState),
) {
  const prev = readCheckoutSnapshot();
  const next =
    typeof updater === "function" ? updater(prev) : { ...prev, ...updater };
  writeCheckoutState(next);
}

export function useCheckoutHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}
