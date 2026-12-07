import type { AppLocale } from "@/i18n/routing";

export type { AppLocale };

/**
 * Locale-aware picks for DATABASE content (§4 — interface language never
 * changes content language). English variants are used only where they exist
 * as recorded data (never fabricated): structural/administrative fields
 * (titles, classification labels, stage and year names) carry curated
 * English; scholarly prose (objectives, translations, descriptions) stays in
 * its original language and callers show a content-language note.
 */
export function pickTitle(
  locale: AppLocale,
  row: { titleUr: string; titleEn?: string | null },
): string {
  return locale === "en" && row.titleEn ? row.titleEn : row.titleUr;
}

export function pickName(
  locale: AppLocale,
  row: { nameUr: string; nameEn?: string | null },
): string {
  return locale === "en" && row.nameEn ? row.nameEn : row.nameUr;
}

/** Subtitle pairing: the interface-language name first, the other second. */
export function namePair(
  locale: AppLocale,
  row: { nameUr: string; nameEn?: string | null },
): { primary: string; secondary: string } {
  const en = pickName(locale, row);
  return { primary: en, secondary: en === row.nameUr ? (row.nameEn ?? row.nameUr) : row.nameUr };
}

/** Fallback-aware field pick for nullable En columns. */
export function pickField(locale: AppLocale, en: string | null | undefined, ur: string | null | undefined): string | null {
  if (locale === "en") return en ?? ur ?? null;
  return ur ?? en ?? null;
}
