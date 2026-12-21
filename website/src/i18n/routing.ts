import {defineRouting} from "next-intl/routing";

/**
 * Locale routing (Prompt: bilingual platform §5, §7).
 *
 * Urdu is the PRIMARY instructional language (AGENTS.md rule 4) and therefore
 * the default locale; English is the supplementary interface locale (rule 6).
 * `localePrefix: "always"` gives every page an explicit /ur or /en prefix —
 * one application, one database, locale-aware URLs only.
 */
export const routing = defineRouting({
  locales: ["ur", "en"],
  defaultLocale: "ur",
  localePrefix: "always",
});

export type AppLocale = (typeof routing.locales)[number];

export const LOCALE_NAMES: Record<AppLocale, string> = {
  ur: "اردو",
  en: "English",
};

export function isAppLocale(value: string | undefined | null): value is AppLocale {
  return value === "ur" || value === "en";
}

/** Interface direction per locale (§3 — true RTL/LTR architecture). */
export function dirOf(locale: AppLocale): "rtl" | "ltr" {
  return locale === "ur" ? "rtl" : "ltr";
}
