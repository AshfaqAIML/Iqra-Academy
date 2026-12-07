import { NextResponse, type NextRequest } from "next/server";

/**
 * Protected routes — cookie-presence gate for UX (redirect to /login).
 * The REAL authorization happens server-side: every API route handler
 * enforces requirePermission/requireUser, and /admin pages re-check the
 * session server-side (defense in depth — never only frontend conditions).
 * (Next 16 proxy convention — formerly middleware.)
 */
export function proxy(request: NextRequest) {
  const hasSession = request.cookies.has("dna_session");
  if (!hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    // Prompt 8 §8 — private student areas need a session for anything to show
    "/dashboard/:path*",
    "/study/:path*",
    "/vocabulary/:path*",
    "/notes/:path*",
    "/profile/:path*",
  ],
};
