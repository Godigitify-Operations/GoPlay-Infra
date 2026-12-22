import "server-only";

import { createApiClient } from "@goplay/api-client";

/**
 * FastAPI client for Server Components (SSR). Talks to the API directly over the
 * internal URL. Browser code must use same-origin /api/* instead.
 */
export const api = createApiClient({
  baseUrl: process.env.API_INTERNAL_URL ?? "http://localhost:8000",
});
