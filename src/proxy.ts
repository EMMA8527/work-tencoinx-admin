import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth/jwt";
import { isInternalRequest } from "@/lib/api/internal";

/**
 * - `/api/admin/*` only answers this app's own server (pages and server actions);
 *   browsers never hold the internal secret, so direct calls get a 404.
 * - `/admin/*` requires a validly signed session cookie. Account status and permissions
 *   are checked by the API on every request.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/admin")) {
    return isInternalRequest(request.headers)
      ? NextResponse.next()
      : NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const isSignedIn = token ? (await verifySessionToken(token)) !== null : false;

  if (pathname.startsWith("/admin") && !isSignedIn) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (pathname === "/" || pathname === "/login") {
    if (isSignedIn) return NextResponse.redirect(new URL("/admin", request.url));
    if (pathname === "/") return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login", "/admin/:path*", "/api/admin/:path*"],
};
