"use client";

import { useEffect } from "react";

export const UTM_KEY = "gp_utm";
const KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid"];

/** Remembers campaign parameters from the landing URL for this visit, for the enquiry form. */
export function UtmCapture() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const found = Object.fromEntries(
      KEYS.flatMap((k) => {
        const v = params.get(k);
        return v ? [[k, v.slice(0, 200)]] : [];
      }),
    );
    if (Object.keys(found).length > 0) {
      try {
        sessionStorage.setItem(UTM_KEY, JSON.stringify(found));
      } catch {
        // Storage blocked: campaign data is optional.
      }
    }
  }, []);
  return null;
}

export function readUtm(): Record<string, string> {
  try {
    const raw = sessionStorage.getItem(UTM_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    if (!parsed || typeof parsed !== "object") return {};
    return Object.fromEntries(
      Object.entries(parsed).filter((e): e is [string, string] => typeof e[1] === "string"),
    );
  } catch {
    return {};
  }
}
