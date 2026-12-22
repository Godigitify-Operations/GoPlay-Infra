import { NextResponse, type NextRequest } from "next/server";

/**
 * Redirect only: if the session cookie is missing, send the visitor to the
 * right login page. It never trusts the cookie's value: FastAPI checks the
 * session (and admin role) on every request.
 */
const ADMIN_COOKIE = "gp_admin";
const CUSTOMER_COOKIE = "gp_customer";

const CUSTOMER_PATHS = ["/cart", "/checkout", "/account", "/order"];

function startsWithSegment(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (startsWithSegment(pathname, "/admin")) {
    if (pathname === "/admin/login" || request.cookies.has(ADMIN_COOKIE)) {
      return NextResponse.next();
    }
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  if (CUSTOMER_PATHS.some((p) => startsWithSegment(pathname, p))) {
    if (request.cookies.has(CUSTOMER_COOKIE)) {
      return NextResponse.next();
    }
    const login = new URL("/login", request.url);
    // The login page must only follow same-site relative paths (no open redirect).
    login.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(login);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/cart/:path*",
    "/checkout/:path*",
    "/account/:path*",
    "/order/:path*",
  ],
};
