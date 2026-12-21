import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/i18n/routing";

/**
 * Next 16 proxy (formerly middleware) — two composed concerns:
 *
 * 1. Locale routing (next-intl): adds/normalises the /ur|/en prefix on every
 *    page path, preserves the current path and negotiates the locale
 *    (NEXT_LOCALE cookie → Accept-Language → default ur). §1, §6, §7.
 *
 * 2. Private-area session gate (cookie presence for UX only — the REAL
 *    authorization happens server-side in every API route handler and admin
 *    page; defense in depth). Private paths are detected WITH or WITHOUT the
 *    locale prefix; unauthenticated visits go to the locale-aware /login
 *    with a ?next= return path.
 */

const handleI18nRouting = createMiddleware(routing);

const PRIVATE_PREFIXES = ["/admin", "/dashboard", "/study", "/vocabulary", "/notes", "/profile", "/exam", "/certificates"];

/** Path without its /ur|/en prefix (empty prefix → unchanged). */
function stripLocale(pathname: string): string {
  const match = /^\/(ur|en)(\/|$)/.exec(pathname);
  return match ? pathname.slice(match[0].length - 1) || "/" : pathname;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasLocalePrefix = /^\/(ur|en)(\/|$)/.test(pathname);
  const barePath = stripLocale(pathname);
  const isPrivate = PRIVATE_PREFIXES.some(
    (p) => barePath === p || barePath.startsWith(`${p}/`),
  );

  if (isPrivate && !request.cookies.has("dna_session")) {
    // Gate private areas only once the locale prefix is present; unprefixed
    // private paths are first normalised by the locale routing redirect.
    if (hasLocalePrefix) {
      const locale = pathname.split("/")[1];
      const url = request.nextUrl.clone();
      url.pathname = `/${locale}/login`;
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
  }

  return handleI18nRouting(request);
}

export const config = {
  // Everything except API routes, Next internals and files with extensions.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
