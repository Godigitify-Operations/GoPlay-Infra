export type ErrorResourceCode =
  | "UNKNOWN"
  | "NETWORK_ERROR"
  | "UNAUTHORIZED"
  | "SESSION_EXPIRED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "VALIDATION_ERROR"
  | "RATE_LIMITED"
  | "SERVER_ERROR"
  | "DASHBOARD_LOAD_FAILED"
  | "DASHBOARD_EMPTY"
  | "ENQUIRIES_LOAD_FAILED"
  | "ORDERS_LOAD_FAILED"
  | "STOCK_LOAD_FAILED"
  | "ACTION_RETRY"
  | "ERROR_TITLE";

export type ErrorCode = ErrorResourceCode | (string & {});

export function resolveErrorMessage(
  messages: Record<string, string>,
  code: ErrorCode,
): string {
  return messages[code] ?? messages.UNKNOWN ?? code;
}
