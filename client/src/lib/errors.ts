export const ERROR_CODES = {
  // General & HTTP/API (1000-1999)
  UNKNOWN: 1000,
  NETWORK_ERROR: 1001,
  UNAUTHORIZED: 1002,
  SESSION_EXPIRED: 1003,
  FORBIDDEN: 1004,
  NOT_FOUND: 1005,
  VALIDATION_ERROR: 1006,
  RATE_LIMITED: 1007,
  SERVER_ERROR: 1008,

  // Dashboard (2000-2999)
  DASHBOARD_LOAD_FAILED: 2001,
  DASHBOARD_EMPTY: 2002,
  ENQUIRIES_LOAD_FAILED: 2003,
  ORDERS_LOAD_FAILED: 2004,
  STOCK_LOAD_FAILED: 2005,

  // UI labels (9000-9999)
  ERROR_TITLE: 9001,
  ACTION_RETRY: 9002,
} as const;

export type ErrorResourceCode = keyof typeof ERROR_CODES;
export type ErrorNumericCode = (typeof ERROR_CODES)[ErrorResourceCode];
export type ErrorCode =
  | ErrorNumericCode
  | ErrorResourceCode
  | (number & {})
  | (string & {});

function normalizeErrorKey(code: ErrorCode): string {
  if (typeof code === "number") {
    return String(code);
  }
  if (code in ERROR_CODES) {
    return String(ERROR_CODES[code as ErrorResourceCode]);
  }
  return code;
}

export function resolveErrorMessage(
  messages: Record<string, string>,
  code: ErrorCode,
): string {
  const key = normalizeErrorKey(code);
  const fallbackKey = String(ERROR_CODES.UNKNOWN);
  return messages[key] ?? messages[fallbackKey] ?? key;
}
