"use client";

import { useSyncExternalStore } from "react";

import {
  getCheckoutState,
  updateCheckoutState,
  useCheckoutHydrated,
  useCheckoutState,
} from "@/lib/checkout-session";
import {
  SAMPLE_ADDRESSES,
  type CanonicalOrderStatus,
  type PlacedOrder,
  type SavedAddress,
} from "@/lib/shop-types";

const ACCOUNT_PREFS_KEY = "gp-account-profile";
const ACCOUNT_PREFS_EVENT = "gp:account-profile-updated";
const ORDERS_KEY = "gp-placed-orders";
const ORDERS_EVENT = "gp:orders-updated";
const ACCOUNT_ORDERS_META_KEY = "gp-account-orders-meta";
const ACCOUNT_ORDERS_META_EVENT = "gp:account-orders-meta-updated";

export type AccountOrderLifecycle =
  | "paid"
  | "cod"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled";

export type AccountOrderRecord = PlacedOrder & {
  lifecycle: AccountOrderLifecycle;
  /** Canonical status enum aligned with PRD §6A and LLD §12. */
  canonicalStatus: CanonicalOrderStatus;
  placedLabel: string;
  statusPillText: string;
  statusPillTone: "blue" | "green" | "grey";
  statusNote: string;
  statusNoteHasTodo?: boolean;
  deliveredDateLabel?: string | null;
  refundSummary?: string | null;
  courier?: {
    name: string;
    awb: string;
    trackUrl: string;
  } | null;
  canCancel: boolean;
  canInvoice: boolean;
  canReturn: boolean;
  canReview: boolean;
};

export type AccountProfile = {
  fullName: string;
  email: string;
  phone: string;
  organisation: string;
  hasPassword: boolean;
  deviceCount: number;
  prefs: {
    whatsappUpdates: boolean;
    offersAndNew: boolean;
  };
};

type AccountOrdersMeta = Record<
  string,
  { cancelledReason: string; cancelledAt: string }
>;

const DEFAULT_PROFILE: AccountProfile = {
  fullName: "Ravi Verma",
  email: "coach.ravi@example.com",
  phone: "9876543210",
  organisation: "Sunrise Public School",
  hasPassword: false,
  deviceCount: 2,
  prefs: {
    whatsappUpdates: true,
    offersAndNew: false,
  },
};

export const SAMPLE_ACCOUNT_ORDERS: readonly AccountOrderRecord[] = [
  {
    id: "GP-2612-04821",
    status: "paid",
    lifecycle: "paid",
    canonicalStatus: "processing",
    createdAt: "2026-12-29T10:42:00Z",
    placedLabel: "29 Dec 2026",
    statusPillText: "Paid · processing",
    statusPillTone: "blue",
    statusNote: "Printing has started. Ships in — days",
    statusNoteHasTodo: true,
    user: { name: "Ravi Verma", email: "coach.ravi@example.com" },
    address: SAMPLE_ADDRESSES[0],
    gst: {
      enabled: true,
      gstin: "23AAAAA0000A1Z5",
      businessName: "Sunrise Public School",
    },
    paymentMethod: "upi",
    paymentSubMethod: "UPI",
    paymentRef: "pay_SAMPLE123",
    items: [
      {
        id: "sample_ln_1",
        productId: "sp-1",
        slug: "dry-fit-team-jersey",
        category: "t-shirts",
        categoryLabel: "T-shirt",
        name: "Dry-fit team jersey",
        image: "/images/photos/polo-blue.webp",
        tint: "#EEF3FD",
        price: 54900,
        mrp: null,
        colour: "Royal blue",
        personalisationRows: [
          { id: "r1", name: "SHARMA", number: "10", size: "M" },
          { id: "r2", name: "PRIYA", number: "7", size: "S" },
          { id: "r3", name: "ARJUN", number: "9", size: "L" },
        ],
        logoFileName: "school-crest.png",
        quantity: 3,
      },
      {
        id: "sample_ln_2",
        productId: "sp-2",
        slug: "cotton-training-tee",
        category: "t-shirts",
        categoryLabel: "T-shirt",
        name: "Cotton training tee",
        image: "/images/photos/tee-green.webp",
        tint: "#E8F6E6",
        price: 34900,
        mrp: 44900,
        colour: "Green",
        size: "M",
        quantity: 2,
      },
      {
        id: "sample_ln_3",
        productId: "sp-10",
        slug: "star-trophy",
        category: "trophies",
        categoryLabel: "Trophy",
        name: "Star trophy",
        image: "/images/photos/trophy-star.webp",
        tint: "#FFF6D6",
        price: 74900,
        mrp: null,
        colour: "Gold",
        engravingText: "INDORE CUP 2026 · WINNERS",
        quantity: 1,
      },
    ],
    totalQty: 6,
    itemsMrp: 329400,
    mrpDiscount: 20000,
    couponCode: "TEAM10",
    couponAmount: 30900,
    finalTotal: 278500,
    isSample: true,
    courier: null,
    canCancel: true,
    canInvoice: false,
    canReturn: false,
    canReview: false,
  },
  {
    id: "GP-2611-03307",
    status: "paid",
    lifecycle: "delivered",
    canonicalStatus: "delivered",
    createdAt: "2026-11-14T09:15:00Z",
    placedLabel: "14 Nov 2026",
    deliveredDateLabel: "20 Nov",
    statusPillText: "Delivered 20 Nov",
    statusPillTone: "green",
    statusNote: "Delivered to Sunrise Public School.",
    user: { name: "Ravi Verma", email: "coach.ravi@example.com" },
    address: SAMPLE_ADDRESSES[0],
    gst: { enabled: false, gstin: "", businessName: "" },
    paymentMethod: "upi",
    paymentSubMethod: "UPI",
    paymentRef: "pay_SAMPLE208",
    items: [
      {
        id: "sample_ln_4",
        productId: "sp-5",
        slug: "sports-day-medal",
        category: "trophies",
        categoryLabel: "Trophy",
        name: "Sports day medal",
        image: "/images/photos/sports-medal.webp",
        tint: "#FFF6D6",
        price: 14900,
        mrp: 19900,
        colour: "Gold",
        engravingText: "ANNUAL SPORTS DAY",
        quantity: 8,
      },
    ],
    totalQty: 8,
    itemsMrp: 159200,
    mrpDiscount: 40000,
    couponCode: null,
    couponAmount: 0,
    finalTotal: 119200,
    isSample: true,
    courier: {
      name: "BlueDart Express",
      awb: "BD-SAMPLE-7741",
      trackUrl: "https://www.bluedart.com/tracking",
    },
    canCancel: false,
    canInvoice: true,
    canReturn: true,
    canReview: true,
  },
  {
    id: "GP-2610-01992",
    status: "paid",
    lifecycle: "cancelled",
    canonicalStatus: "refunded",
    createdAt: "2026-10-02T11:20:00Z",
    placedLabel: "2 Oct 2026",
    statusPillText: "Cancelled · refunded",
    statusPillTone: "grey",
    statusNote: "Refund of ₹1,299 sent to your UPI on 4 Oct.",
    refundSummary: "Refund of ₹1,299 sent to your UPI on 4 Oct 2026 (sample).",
    user: { name: "Ravi Verma", email: "coach.ravi@example.com" },
    address: SAMPLE_ADDRESSES[0],
    gst: { enabled: false, gstin: "", businessName: "" },
    paymentMethod: "upi",
    paymentSubMethod: "UPI",
    paymentRef: "pay_SAMPLE314",
    items: [
      {
        id: "sample_ln_5",
        productId: "sp-12",
        slug: "kids-classroom-chair",
        category: "furniture",
        categoryLabel: "Furniture",
        name: "Kids classroom chair",
        image: "/images/photos/moulded-chair.webp",
        tint: "#EEF3FD",
        price: 129900,
        mrp: null,
        colour: "Blue",
        quantity: 1,
      },
    ],
    totalQty: 1,
    itemsMrp: 129900,
    mrpDiscount: 0,
    couponCode: null,
    couponAmount: 0,
    finalTotal: 129900,
    isSample: true,
    courier: null,
    canCancel: false,
    canInvoice: false,
    canReturn: false,
    canReview: false,
  },
  {
    id: "GP-2609-00871",
    status: "paid",
    lifecycle: "delivered",
    canonicalStatus: "delivered",
    createdAt: "2026-09-18T14:05:00Z",
    placedLabel: "18 Sep 2026",
    deliveredDateLabel: "26 Sep",
    statusPillText: "Delivered 26 Sep",
    statusPillTone: "green",
    statusNote: "Delivered to Sunrise Public School.",
    user: { name: "Ravi Verma", email: "coach.ravi@example.com" },
    address: SAMPLE_ADDRESSES[0],
    gst: { enabled: false, gstin: "", businessName: "" },
    paymentMethod: "card",
    paymentSubMethod: "Card",
    paymentRef: "pay_SAMPLE419",
    items: [
      {
        id: "sample_ln_6",
        productId: "sp-4",
        slug: "student-desk-and-bench",
        category: "furniture",
        categoryLabel: "Furniture",
        name: "Student desk and bench",
        image: "/images/photos/school-desk.webp",
        tint: "#E8F6E6",
        price: 449900,
        mrp: null,
        colour: "Green",
        quantity: 1,
      },
    ],
    totalQty: 1,
    itemsMrp: 449900,
    mrpDiscount: 0,
    couponCode: null,
    couponAmount: 0,
    finalTotal: 449900,
    isSample: true,
    courier: {
      name: "Delhivery",
      awb: "DLV-SAMPLE-9023",
      trackUrl: "https://www.delhivery.com/tracking",
    },
    canCancel: false,
    canInvoice: true,
    canReturn: true,
    canReview: true,
  },
];

/* Profile storage */
let cachedProfileRaw: string | null = null;
let cachedProfile: AccountProfile = DEFAULT_PROFILE;

function readProfileSnapshot(): AccountProfile {
  if (typeof window === "undefined") return DEFAULT_PROFILE;
  try {
    const raw = window.localStorage.getItem(ACCOUNT_PREFS_KEY);
    if (raw === cachedProfileRaw) return cachedProfile;
    cachedProfileRaw = raw;
    if (!raw) {
      cachedProfile = DEFAULT_PROFILE;
      return cachedProfile;
    }
    const parsed = JSON.parse(raw) as Partial<AccountProfile>;
    cachedProfile = {
      ...DEFAULT_PROFILE,
      ...parsed,
      prefs: {
        ...DEFAULT_PROFILE.prefs,
        ...(parsed.prefs ?? {}),
      },
    };
    return cachedProfile;
  } catch {
    return DEFAULT_PROFILE;
  }
}

function writeProfile(next: AccountProfile) {
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(ACCOUNT_PREFS_KEY, raw);
    cachedProfileRaw = raw;
    cachedProfile = next;
    window.dispatchEvent(new Event(ACCOUNT_PREFS_EVENT));
  } catch {
    // Ignore storage errors
  }
}

function subscribeProfile(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(ACCOUNT_PREFS_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(ACCOUNT_PREFS_EVENT, cb);
  };
}

export function useAccountProfile(): AccountProfile {
  const stored = useSyncExternalStore(
    subscribeProfile,
    readProfileSnapshot,
    () => DEFAULT_PROFILE,
  );
  const checkout = useCheckoutState();
  return {
    ...stored,
    fullName: checkout.user?.name || stored.fullName,
    email: checkout.user?.email || stored.email,
  };
}

export function updateAccountProfile(
  updater: Partial<AccountProfile> | ((prev: AccountProfile) => AccountProfile),
) {
  const prev = readProfileSnapshot();
  const next =
    typeof updater === "function" ? updater(prev) : { ...prev, ...updater };
  writeProfile(next);

  // Keep checkout session user synced when name or email updates.
  const co = getCheckoutState();
  if (co.user && (next.fullName !== co.user.name || next.email !== co.user.email)) {
    updateCheckoutState({
      user: { name: next.fullName, email: next.email },
    });
  }
}

export function logoutAccountSession() {
  updateCheckoutState({ user: null });
}

export function deleteAccountData() {
  try {
    window.localStorage.removeItem(ACCOUNT_PREFS_KEY);
    cachedProfileRaw = null;
    cachedProfile = DEFAULT_PROFILE;
    window.dispatchEvent(new Event(ACCOUNT_PREFS_EVENT));
  } catch {
    // Ignore
  }
  updateCheckoutState({
    user: null,
    chosenAddress: null,
    gst: { enabled: false, gstin: "", businessName: "" },
  });
}

/* Account orders meta (cancelled state overrides stored locally) */
const EMPTY_META: AccountOrdersMeta = {};
let cachedMetaRaw: string | null = null;
let cachedMeta: AccountOrdersMeta = EMPTY_META;

function readMetaSnapshot(): AccountOrdersMeta {
  if (typeof window === "undefined") return EMPTY_META;
  try {
    const raw = window.localStorage.getItem(ACCOUNT_ORDERS_META_KEY);
    if (raw === cachedMetaRaw) return cachedMeta;
    cachedMetaRaw = raw;
    if (!raw) {
      cachedMeta = EMPTY_META;
      return cachedMeta;
    }
    const parsed = JSON.parse(raw) as AccountOrdersMeta;
    cachedMeta = parsed && typeof parsed === "object" ? parsed : EMPTY_META;
    return cachedMeta;
  } catch {
    return EMPTY_META;
  }
}

function subscribeMeta(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(ACCOUNT_ORDERS_META_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(ACCOUNT_ORDERS_META_EVENT, cb);
  };
}

export function cancelAccountOrder(orderId: string, reason: string) {
  try {
    const current = readMetaSnapshot();
    const next: AccountOrdersMeta = {
      ...current,
      [orderId]: { cancelledReason: reason, cancelledAt: new Date().toISOString() },
    };
    const raw = JSON.stringify(next);
    window.localStorage.setItem(ACCOUNT_ORDERS_META_KEY, raw);
    cachedMetaRaw = raw;
    cachedMeta = next;
    window.dispatchEvent(new Event(ACCOUNT_ORDERS_META_EVENT));
  } catch {
    // Ignore
  }
}

/* Read merged orders (user's newly placed orders from localStorage + sample board orders) */
const EMPTY_LOCAL_ORDERS: Record<string, PlacedOrder> = {};
let cachedLocalRaw: string | null = null;
let cachedLocal: Record<string, PlacedOrder> = EMPTY_LOCAL_ORDERS;

function readLocalOrdersSnapshot(): Record<string, PlacedOrder> {
  if (typeof window === "undefined") return EMPTY_LOCAL_ORDERS;
  try {
    const raw = window.localStorage.getItem(ORDERS_KEY);
    if (raw === cachedLocalRaw) return cachedLocal;
    cachedLocalRaw = raw;
    if (!raw) {
      cachedLocal = EMPTY_LOCAL_ORDERS;
      return cachedLocal;
    }
    const parsed = JSON.parse(raw) as Record<string, PlacedOrder>;
    cachedLocal =
      parsed && typeof parsed === "object" ? parsed : EMPTY_LOCAL_ORDERS;
    return cachedLocal;
  } catch {
    return EMPTY_LOCAL_ORDERS;
  }
}

function subscribeLocalOrders(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(ORDERS_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(ORDERS_EVENT, cb);
  };
}

function formatPlacedDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "Today";
  }
}

function mapPlacedToAccountOrder(
  order: PlacedOrder,
  meta: AccountOrdersMeta,
): AccountOrderRecord {
  const cancelInfo = meta[order.id];
  const isCod = order.status === "cod";
  if (cancelInfo) {
    return {
      ...order,
      lifecycle: "cancelled",
      canonicalStatus: isCod ? "cancelled" : "refunded",
      placedLabel: formatPlacedDate(order.createdAt),
      statusPillText: isCod ? "Cancelled" : "Cancelled · refunded",
      statusPillTone: "grey",
      statusNote: isCod
        ? `Order cancelled (${cancelInfo.cancelledReason}).`
        : `Cancelled (${cancelInfo.cancelledReason}). Refund sent back to your payment method.`,
      refundSummary: isCod
        ? "No payment was collected for this cash-on-delivery order."
        : `Refund initiated back to your ${order.paymentMethod.toUpperCase()} account.`,
      courier: null,
      canCancel: false,
      canInvoice: false,
      canReturn: false,
      canReview: false,
    };
  }
  return {
    ...order,
    lifecycle: isCod ? "cod" : "paid",
    canonicalStatus: isCod ? "pending_payment" : "processing",
    placedLabel: formatPlacedDate(order.createdAt),
    statusPillText: isCod ? "Pending payment (COD)" : "Paid · processing",
    statusPillTone: "blue",
    statusNote: isCod
      ? "Confirmed. Pay when it arrives."
      : "Printing has started. Ships in — days",
    statusNoteHasTodo: !isCod,
    courier: null,
    canCancel: true,
    canInvoice: false,
    canReturn: false,
    canReview: false,
  };
}

export function useAccountOrders(): AccountOrderRecord[] {
  const localMap = useSyncExternalStore(
    subscribeLocalOrders,
    readLocalOrdersSnapshot,
    () => EMPTY_LOCAL_ORDERS,
  );
  const meta = useSyncExternalStore(
    subscribeMeta,
    readMetaSnapshot,
    () => EMPTY_META,
  );

  const localOrders = Object.values(localMap).map((o) =>
    mapPlacedToAccountOrder(o, meta),
  );
  const sampleOrders = SAMPLE_ACCOUNT_ORDERS.map((s) => {
    const cancelInfo = meta[s.id];
    if (!cancelInfo) return s;
    return {
      ...s,
      lifecycle: "cancelled" as const,
      statusPillText: "Cancelled · refunded",
      statusPillTone: "grey" as const,
      statusNote: `Cancelled (${cancelInfo.cancelledReason}). Refund initiated to original payment method.`,
      refundSummary: `Cancelled on ${formatPlacedDate(cancelInfo.cancelledAt)}. Refund goes back to your original payment method.`,
      canCancel: false,
      canInvoice: false,
      canReturn: false,
      canReview: false,
    };
  });

  const combined = [...localOrders, ...sampleOrders];
  combined.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  return combined;
}

export function useAccountAuth() {
  const hydrated = useCheckoutHydrated();
  const state = useCheckoutState();
  return {
    hydrated,
    isLoggedIn: Boolean(state.user),
    user: state.user,
  };
}

export function useAccountAddresses() {
  const state = useCheckoutState();
  const defaultIdx = state.addresses.findIndex((a) => a.isDefault);
  const ordered = [...state.addresses].sort(
    (a, b) => Number(Boolean(b.isDefault)) - Number(Boolean(a.isDefault)),
  );
  // Ensure first card is marked default if none explicitly flagged.
  const normalized: SavedAddress[] =
    ordered.length > 0 && defaultIdx < 0
      ? ordered.map((a, idx) => (idx === 0 ? { ...a, isDefault: true } : a))
      : ordered;

  return {
    addresses: normalized,
    setDefault(id: string) {
      updateCheckoutState((prev) => ({
        ...prev,
        selectedAddressId: id,
        addresses: prev.addresses.map((a) => ({
          ...a,
          isDefault: a.id === id,
        })),
      }));
    },
    addAddress(addr: SavedAddress) {
      updateCheckoutState((prev) => {
        const hasDefault = prev.addresses.some((a) => a.isDefault);
        const nextAddr = { ...addr, isDefault: !hasDefault };
        return {
          ...prev,
          addresses: [...prev.addresses, nextAddr],
        };
      });
    },
    updateAddress(updated: SavedAddress) {
      updateCheckoutState((prev) => ({
        ...prev,
        addresses: prev.addresses.map((a) =>
          a.id === updated.id ? { ...updated, isDefault: a.isDefault } : a,
        ),
      }));
    },
    removeAddress(id: string) {
      updateCheckoutState((prev) => {
        const target = prev.addresses.find((a) => a.id === id);
        if (target?.isDefault) return prev;
        return {
          ...prev,
          addresses: prev.addresses.filter((a) => a.id !== id),
        };
      });
    },
  };
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "GP";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
