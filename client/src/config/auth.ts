export type SessionRole = "customer" | "admin";

export const SESSION_COOKIE_NAME =
  process.env.NODE_ENV === "production" ? "__Host-session" : "goplay_session";

export const SESSION_LIFETIME_SECONDS: Record<SessionRole, number> = {
  customer: 30 * 24 * 60 * 60, // 30 days
  admin: 8 * 60 * 60, // 8 hours
};

export const ADMIN_IDLE_TIMEOUT_SECONDS = 30 * 60; // 30 minutes
export const SESSION_TOUCH_INTERVAL_SECONDS = 60; // avoid writing on every request

export const INTERNAL_JWT_CONFIG = {
  issuer: "goplay-client",
  audience: "goplay-server",
  algorithm: "EdDSA",
  ttlSeconds: 60,
} as const;

export const ADMIN_PATH_PREFIXES = [
  "/dashboard",
  "/enquiries",
  "/catalogue",
  "/media",
  "/settings",
] as const;

export const CUSTOMER_PATH_PREFIXES = ["/account"] as const;

export const PROTECTED_PATH_PREFIXES = [
  ...ADMIN_PATH_PREFIXES,
  ...CUSTOMER_PATH_PREFIXES,
] as const;
