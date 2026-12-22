import createClient, { type ClientOptions } from "openapi-fetch";

import type { paths } from "./schema";

export type { components, operations, paths } from "./schema";

/**
 * Typed client for the FastAPI backend. Types are generated from the API's
 * OpenAPI spec: run `pnpm gen:api` after changing any FastAPI route or schema.
 *
 * In the browser, use baseUrl "" so calls go to same-origin /api/* (Next.js
 * rewrites them to FastAPI and the session cookie stays first-party).
 * On the server (SSR), pass the internal API URL.
 */
export function createApiClient(options: ClientOptions = {}) {
  return createClient<paths>({ credentials: "include", ...options });
}

export type ApiClient = ReturnType<typeof createApiClient>;
