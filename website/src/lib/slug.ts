/**
 * Latin slug helpers. Author-directory URLs derive from the recorded
 * English name when present; an Arabic/Urdu-only name falls back to a short
 * deterministic hash (nothing invented, still URL-safe and stable).
 */

export function slugifyLatin(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}

/** Short deterministic base36 hash for script-fallback slugs. */
function shortHash(input: string): string {
  let h = 5381;
  for (let i = 0; i < input.length; i++) h = ((h * 33) ^ input.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

/** A unique author slug against the given taken set (DB slugs + in-batch). */
export function uniqueAuthorSlug(
  taken: ReadonlySet<string>,
  nameEn: string | null | undefined,
  nameUr: string,
): string {
  const base = slugifyLatin(nameEn ?? "") || `author-${shortHash(nameUr)}`;
  if (!taken.has(base)) return base;
  for (let i = 2; i < 1000; i++) {
    const candidate = `${base}-${i}`;
    if (!taken.has(candidate)) return candidate;
  }
  return `${base}-${Date.now().toString(36)}`;
}
