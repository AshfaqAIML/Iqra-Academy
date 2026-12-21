/**
 * Client-side display of API error envelopes (shared by every form).
 *
 * The API returns `{ ok: false, code, errorUr, error }` where `error` is the
 * message in the caller's interface locale (set from the NEXT_LOCALE cookie,
 * see server/http.ts) and `errorUr` is the original Urdu. Forms render
 * `error ?? errorUr` — English interface → English error, Urdu interface →
 * Urdu error, and unauthenticated/guest edge cases still make sense.
 */
export function apiErrorMessage(
  body: { error?: string; errorUr?: string } | null | undefined,
): string | undefined {
  return body?.error ?? body?.errorUr ?? undefined;
}

/** First validation issue message from a `fail(400, "VALIDATION_ERROR")` body. */
export function apiValidationIssue(
  body: { issues?: { message?: string }[] } | null | undefined,
): string | undefined {
  const issue = body?.issues?.[0];
  return issue?.message ?? undefined;
}
