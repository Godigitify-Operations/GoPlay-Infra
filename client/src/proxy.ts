import { NextResponse, type NextRequest } from "next/server";

/**
 * Pages, redirect only: if the session cookie is missing, send the visitor to the
 * right login page. It never trusts the cookie's value: FastAPI checks the
 * session (and admin role) on every request.
 *
 * API calls: tell FastAPI the visitor's IP (see withVisitorIp).
 */
const ADMIN_COOKIE = "gp_admin";
const CUSTOMER_COOKIE = "gp_customer";

const CUSTOMER_PATHS = ["/cart", "/checkout", "/account", "/order"];

function startsWithSegment(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/**
 * FastAPI may run on another host, where every call seems to come from this server.
 * Pass on the visitor's IP for its rate limits, with the shared secret so FastAPI can
 * tell it from a forged header. The right-most x-forwarded-for entry is the one our
 * host added. Not named x-internal-secret on purpose: that one opens /api/internal/*.
 */
function withVisitorIp(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.delete("x-visitor-ip");
  headers.delete("x-visitor-ip-secret");
  const ip = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim();
  const secret = process.env.INTERNAL_API_SECRET;
  if (ip && secret) {
    headers.set("x-visitor-ip", ip);
    headers.set("x-visitor-ip-secret", secret);
  }
  return NextResponse.next({ request: { headers } });
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (startsWithSegment(pathname, "/api")) return withVisitorIp(request);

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
    // Same paths as the rewrite in next.config.ts.
    "/api/((?!uploadthing(?:/|$)|revalidate(?:/|$)).*)",
    "/admin/:path*",
    "/cart/:path*",
    "/checkout/:path*",
    "/account/:path*",
    "/order/:path*",
  ],
};
