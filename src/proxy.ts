import { NextResponse, type NextRequest } from "next/server";

// Optimistic check only: pages and actions do the real session check.
export function proxy(request: NextRequest) {
  if (!request.cookies.has("qnc_session")) {
    return NextResponse.redirect(new URL("/app/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/app/admin/:path*", "/app/company/:path*", "/app/theatre/:path*"],
};
