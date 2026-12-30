import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import {
  ADMIN_PATH_PREFIXES,
  CUSTOMER_PATH_PREFIXES,
  SESSION_COOKIE_NAME,
} from "@/config/auth";
import { routes } from "@/config/routes";

/**
 * Optimistic redirect check only (cookie presence).
 * Real session and role verification runs server-side via requireSession()/requireAdmin().
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const isAdminPath = ADMIN_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  const isCustomerPath = CUSTOMER_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (!isAdminPath && !isCustomerPath) {
    return NextResponse.next();
  }

  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!sessionCookie) {
    const loginPath = isAdminPath ? routes.admin.login : routes.public.login;
    const loginUrl = new URL(loginPath, request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/enquiries/:path*",
    "/catalogue/:path*",
    "/media/:path*",
    "/settings/:path*",
    "/account/:path*",
  ],
};
