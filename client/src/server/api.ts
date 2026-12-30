import "server-only";

import { randomUUID } from "node:crypto";

import { importPKCS8, SignJWT } from "jose";

import { INTERNAL_JWT_CONFIG, type SessionRole } from "@/config/auth";
import type { SessionData } from "@/server/session";

type SigningKey = Awaited<ReturnType<typeof importPKCS8>>;

let cachedPrivateKey: SigningKey | null = null;
let cachedRawPem: string | null = null;

function normalizePem(raw: string): string {
  return raw.replaceAll("\\n", "\n").trim();
}

async function getPrivateKey(): Promise<SigningKey> {
  const raw = process.env.INTERNAL_JWT_PRIVATE_KEY ?? "";
  const pem = normalizePem(raw);
  if (!pem) {
    throw new Error("INTERNAL_JWT_PRIVATE_KEY is not configured.");
  }

  if (cachedPrivateKey && cachedRawPem === pem) {
    return cachedPrivateKey;
  }

  cachedPrivateKey = await importPKCS8(pem, INTERNAL_JWT_CONFIG.algorithm);
  cachedRawPem = pem;
  return cachedPrivateKey;
}

export async function signInternalToken(
  session: Pick<SessionData, "userId" | "role"> | { userId: "guest"; role: "guest" },
): Promise<string> {
  const key = await getPrivateKey();
  const nowSec = Math.floor(Date.now() / 1000);

  return new SignJWT({ role: session.role satisfies SessionRole | "guest" })
    .setProtectedHeader({ alg: INTERNAL_JWT_CONFIG.algorithm })
    .setSubject(session.userId)
    .setIssuer(INTERNAL_JWT_CONFIG.issuer)
    .setAudience(INTERNAL_JWT_CONFIG.audience)
    .setIssuedAt(nowSec)
    .setExpirationTime(nowSec + INTERNAL_JWT_CONFIG.ttlSeconds)
    .sign(key);
}

export interface ApiErrorPayload {
  code: string;
  message: string;
  fields: Record<string, string>;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields: Record<string, string>;

  constructor(status: number, payload: ApiErrorPayload) {
    super(payload.message);
    this.name = "ApiError";
    this.status = status;
    this.code = payload.code;
    this.fields = payload.fields;
  }
}

function getApiBaseUrl(): string {
  const baseUrl = process.env.API_URL?.trim();
  if (!baseUrl) {
    throw new Error("API_URL is not configured.");
  }
  return baseUrl.replace(/\/+$/, "");
}

function isErrorPayload(value: unknown): value is ApiErrorPayload {
  return (
    typeof value === "object" &&
    value !== null &&
    "code" in value &&
    typeof value.code === "string" &&
    "message" in value &&
    typeof value.message === "string"
  );
}

export interface ApiFetchOptions extends Omit<RequestInit, "headers"> {
  headers?: HeadersInit;
  session?: SessionData | null;
  searchParams?: Record<string, string | number | undefined | null>;
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const { session = null, searchParams, headers: extraHeaders, ...init } = options;

  const url = new URL(
    path.startsWith("/") ? path : `/${path}`,
    `${getApiBaseUrl()}/`,
  );

  if (searchParams) {
    for (const [key, value] of Object.entries(searchParams)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }

  const token = await signInternalToken(
    session ?? { userId: "guest", role: "guest" },
  );

  const headers = new Headers(extraHeaders);
  headers.set("Authorization", `Bearer ${token}`);
  headers.set("X-Request-ID", headers.get("X-Request-ID") ?? randomUUID());
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(url, {
    ...init,
    headers,
    // Default to no-store so per-user / admin responses never enter shared caches.
    cache: init.cache ?? "no-store",
  });

  if (!response.ok) {
    let body: unknown = null;
    try {
      body = await response.json();
    } catch {
      // Non-JSON error response; fall through to generic ApiError.
    }

    if (isErrorPayload(body)) {
      throw new ApiError(response.status, {
        code: body.code,
        message: body.message,
        fields: body.fields ?? {},
      });
    }

    throw new ApiError(response.status, {
      code: String(response.status),
      message: `API request failed with status ${response.status}`,
      fields: {},
    });
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
