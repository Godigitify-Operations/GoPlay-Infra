"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

/**
 * Forwards every /quote link (preserving ?sport, ?length, ?width, ?court, ?area,
 * ?surround, ?lines, ?service, ?product, ?group) straight to the single unified
 * Contact + Quote form at /contact#message.
 */
export function QuoteRedirect() {
  const router = useRouter();
  const params = useSearchParams();

  useEffect(() => {
    const next = new URLSearchParams(params.toString());
    if (!next.has("from")) {
      next.set("from", "quote");
    }
    const qs = next.toString();
    router.replace(`/contact${qs ? `?${qs}` : ""}#message`);
  }, [router, params]);

  return null;
}
