import { createApiClient, type components } from "@goplay/api-client";
import type { Middleware } from "openapi-fetch";

/**
 * Admin API client for the browser. Calls same-origin /api/* (rewritten to
 * FastAPI), sends the session cookie, and adds the CSRF header on writes.
 */
export const ADMIN_CSRF_COOKIE = "gp_admin_csrf";

export type Schemas = components["schemas"];

function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie.split("; ").find((c) => c.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : undefined;
}

const csrf: Middleware = {
  onRequest({ request }) {
    if (!["GET", "HEAD", "OPTIONS"].includes(request.method)) {
      request.headers.set("x-csrf-token", readCookie(ADMIN_CSRF_COOKIE) ?? "");
    }
    return request;
  },
};

export const adminApi = createApiClient({ baseUrl: "" });
adminApi.use(csrf);

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    /** Field errors from FastAPI validation, keyed by field name. */
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

type Detail = string | { loc?: (string | number)[]; msg?: string }[] | undefined;

function toApiError(status: number, body: unknown): ApiError {
  const detail = (body as { detail?: Detail } | undefined)?.detail;
  if (typeof detail === "string") return new ApiError(status, detail);
  if (Array.isArray(detail)) {
    const fields: Record<string, string> = {};
    for (const item of detail) {
      const loc = (item.loc ?? []).filter((p) => p !== "body");
      const key = loc.join(".");
      if (key && item.msg) fields[key] = item.msg;
    }
    return new ApiError(status, "Please check the highlighted fields.", fields);
  }
  return new ApiError(status, `Request failed (${status}). Please try again.`);
}

/**
 * Turn an openapi-fetch result into data or a thrown ApiError. A 401 (session
 * expired) sends the admin back to the login page.
 */
export async function unwrap<T>(
  request: Promise<{ data?: T; error?: unknown; response: Response }>,
): Promise<T> {
  const { data, error, response } = await request;
  if (response.status === 401 && typeof window !== "undefined") {
    // A full page load on purpose: it drops every cached admin query.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/admin/login");
  }
  if (!response.ok) throw toApiError(response.status, error);
  return data as T;
}
