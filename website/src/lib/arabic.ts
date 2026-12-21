/**
 * Arabic/Urdu search normalisation — shared by the API search layer and the
 * static design-phase data. Stored originals are NEVER modified; the
 * normalised form is derived into searchTextNormalized columns and query
 * strings (DATABASE_ARCHITECTURE §5).
 */
export function normalizeUrduArabic(input: string): string {
  return input
    .replace(/[\u064B-\u0652\u0670\u0640]/g, "") // harakat + tatweel
    .replace(/[أإآ]/g, "ا")
    .replace(/ي/g, "ی")
    .replace(/ى/g, "ی")
    .replace(/ة/g, "ہ")
    .replace(/ك/g, "ک")
    .replace(/\s+/g, " ")
    .toLowerCase()
    .trim();
}

/** Build the denormalised search column for a catalogue row. */
export function buildSearchText(...parts: (string | null | undefined)[]): string {
  return normalizeUrduArabic(parts.filter(Boolean).join(" ")).slice(0, 2000);
}
