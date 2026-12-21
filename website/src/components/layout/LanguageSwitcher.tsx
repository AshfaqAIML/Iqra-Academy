"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { LOCALE_NAMES, routing, type AppLocale } from "@/i18n/routing";

/** Guest + server-visible persistence (same-origin cookie, 1 year).
 * Module scope: the react-hooks immutability rule forbids the cookie write
 * inside component scope. */
function persistLocaleCookie(next: AppLocale) {
  document.cookie = `NEXT_LOCALE=${next};path=/;max-age=31536000;samesite=lax`;
}

/**
 * Global language switcher (§1): اردو | English — always visible in the main
 * website header, on public and authenticated pages alike (also available in
 * account settings). Switching preserves the exact current page (no reload
 * to the homepage). Keyboard accessible: real buttons in a radiogroup with
 * aria-checked state; the active language is clearly highlighted.
 *
 * Persistence (§6): guests get the NEXT_LOCALE cookie (read by the proxy on
 * the next visit); signed-in users additionally sync UserProfile
 * .preferredLanguage, restored after login and across sessions.
 */
export function LanguageSwitcher({ authenticated = false }: { authenticated?: boolean }) {
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("accessibility");

  const switchTo = (next: AppLocale) => {
    if (next === locale) return;
    persistLocaleCookie(next);
    // Authenticated users: persist in the profile (fire-and-forget; the API
    // ignores it for guests — requireUser rejects unauthenticated PATCHes).
    if (authenticated) {
      void fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferredLanguage: next }),
      }).catch(() => {});
    }
    // §1: same page, same context, new interface language.
    router.replace(pathname, { locale: next, scroll: false });
  };

  return (
    <div
      role="radiogroup"
      aria-label={t("languageSwitcherLabel")}
      className="flex items-center gap-0.5 rounded-full border border-white/25 bg-white/10 p-0.5"
    >
      {routing.locales.map((l) => {
        const active = l === locale;
        return (
          <button
            key={l}
            type="button"
            role="radio"
            aria-checked={active}
            title={t("switchTo", { language: LOCALE_NAMES[l] })}
            onClick={() => switchTo(l)}
            className={`min-w-9 rounded-full px-2 py-1 text-xs font-medium transition-colors sm:min-w-11 sm:px-2.5 sm:text-sm ${
              active
                ? "bg-accent text-white"
                : "text-header-ink hover:bg-white/10 hover:text-accent-strong"
            }`}
          >
            {LOCALE_NAMES[l]}
          </button>
        );
      })}
    </div>
  );
}
