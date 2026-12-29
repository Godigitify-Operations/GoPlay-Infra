"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import type {
  NavbarLatestOrder,
  NavbarUserSession,
} from "@/components/layout/navbar/types";

const CHECKOUT_KEY = "gp-checkout-state";
const CHECKOUT_EVENT = "gp:checkout-updated";
const ORDERS_KEY = "gp-placed-orders";
const ORDERS_EVENT = "gp:orders-updated";
const META_KEY = "gp-account-orders-meta";
const META_EVENT = "gp:account-orders-meta-updated";

type RawCheckoutState = {
  user?: { email?: string; name?: string } | null;
};

type RawOrder = {
  id?: string;
  status?: string;
  createdAt?: string;
  finalTotal?: number;
};

const SAMPLE_LATEST_ORDER: NavbarLatestOrder = {
  id: "GP-2612-04821",
  total: 278500,
  statusLabel: "Paid · processing",
};

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "GP";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

let cachedSignature = "";
let cachedSession: NavbarUserSession = null;

function readSessionSnapshot(): NavbarUserSession {
  if (typeof window === "undefined") return null;
  try {
    const coRaw = window.sessionStorage.getItem(CHECKOUT_KEY);
    const ordersRaw = window.localStorage.getItem(ORDERS_KEY);
    const metaRaw = window.localStorage.getItem(META_KEY);
    const sig = `${coRaw ?? ""}\u0000${ordersRaw ?? ""}\u0000${metaRaw ?? ""}`;
    if (sig === cachedSignature) return cachedSession;
    cachedSignature = sig;

    if (!coRaw) {
      cachedSession = null;
      return null;
    }

    const parsed = JSON.parse(coRaw) as RawCheckoutState;
    const user = parsed?.user;
    if (!user?.email) {
      cachedSession = null;
      return null;
    }

    const fullName = user.name?.trim() || user.email.split("@")[0] || "User";
    const firstName = fullName.split(/\s+/)[0] || fullName;
    const initials = computeInitials(fullName);

    const meta: Record<string, unknown> = metaRaw
      ? (JSON.parse(metaRaw) as Record<string, unknown>)
      : {};
    const localMap: Record<string, RawOrder> = ordersRaw
      ? (JSON.parse(ordersRaw) as Record<string, RawOrder>)
      : {};

    const openLocal = Object.values(localMap)
      .filter((o): o is Required<Pick<RawOrder, "id" | "finalTotal" | "createdAt">> & RawOrder =>
        Boolean(o?.id && typeof o.finalTotal === "number" && !meta[o.id]),
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt ?? 0).getTime() -
          new Date(a.createdAt ?? 0).getTime(),
      );

    const sampleOpen = !meta[SAMPLE_LATEST_ORDER.id] ? 1 : 0;
    const inProgressCount = openLocal.length + sampleOpen;

    let latestOrder: NavbarLatestOrder | null = null;
    if (openLocal.length > 0) {
      const top = openLocal[0];
      latestOrder = {
        id: top.id,
        total: top.finalTotal,
        statusLabel:
          top.status === "cod"
            ? "Pending payment (COD)"
            : "Paid · processing",
      };
    } else if (sampleOpen > 0) {
      latestOrder = SAMPLE_LATEST_ORDER;
    }

    cachedSession = {
      firstName,
      email: user.email,
      initials,
      inProgressCount,
      latestOrder,
    };
    return cachedSession;
  } catch {
    return null;
  }
}

function subscribeSession(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(CHECKOUT_EVENT, cb);
  window.addEventListener(ORDERS_EVENT, cb);
  window.addEventListener(META_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CHECKOUT_EVENT, cb);
    window.removeEventListener(ORDERS_EVENT, cb);
    window.removeEventListener(META_EVENT, cb);
  };
}

/** Ends the client session without modifying other checkout preferences. */
export function logoutFromNavbar() {
  if (typeof window === "undefined") return;
  try {
    const raw = window.sessionStorage.getItem(CHECKOUT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      parsed.user = null;
      window.sessionStorage.setItem(CHECKOUT_KEY, JSON.stringify(parsed));
    }
    cachedSignature = "";
    cachedSession = null;
    window.dispatchEvent(new Event(CHECKOUT_EVENT));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Shared navbar account session hook.
 * Reads live browser session immediately, and when logged in attempts to refresh
 * from GET /api/account/menu (gracefully falls back until backend endpoint exists).
 */
export function useAccountMenuSession(
  propSession?: NavbarUserSession,
): NavbarUserSession {
  const localSession = useSyncExternalStore(
    subscribeSession,
    readSessionSnapshot,
    () => null,
  );
  const baseSession = propSession ?? localSession;
  const [apiSession, setApiSession] = useState<NavbarUserSession>(null);

  useEffect(() => {
    if (!baseSession) return;
    let active = true;

    async function refresh() {
      try {
        const res = await fetch("/api/proxy/account/menu", {
          credentials: "same-origin",
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          firstName?: string;
          email?: string;
          initials?: string;
          inProgressCount?: number;
          latestOrder?: NavbarLatestOrder | null;
        };
        if (active && data?.firstName) {
          setApiSession({
            firstName: data.firstName,
            email: data.email,
            initials: data.initials ?? computeInitials(data.firstName),
            inProgressCount:
              typeof data.inProgressCount === "number"
                ? data.inProgressCount
                : 0,
            latestOrder: data.latestOrder ?? null,
          });
        }
      } catch {
        // Backend endpoint not connected yet; keep local session.
      }
    }

    void refresh();
    const onFocus = () => void refresh();
    window.addEventListener("focus", onFocus);
    return () => {
      active = false;
      window.removeEventListener("focus", onFocus);
    };
  }, [baseSession]);

  if (!baseSession) return null;
  return apiSession ?? baseSession;
}
