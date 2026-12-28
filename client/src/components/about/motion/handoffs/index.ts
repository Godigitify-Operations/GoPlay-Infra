"use client";

import { initAboutHandoffs as initLegacyAboutHandoffs } from "../handoffs";

/**
 * Registry for About page seam handoffs (01-02 ... 08-09).
 * Currently delegates to `../handoffs.ts` during Phase 1; Phase 3 splits each seam into its own module here.
 */
export function initAboutHandoffs(wrapper: HTMLElement): () => void {
  return initLegacyAboutHandoffs(wrapper);
}
