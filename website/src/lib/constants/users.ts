/**
 * User / account constants — allowed values for String columns
 * (DATABASE_ARCHITECTURE.md §0 portability rule; enforced by Zod at boundaries).
 */
export const USER_STATUSES = ["ACTIVE", "SUSPENDED", "DEACTIVATED"] as const;
export const PREFERRED_LANGUAGES = ["ur", "en"] as const;
export const UI_THEMES = ["emerald", "navy", "parchment"] as const;
export const READING_MODES = ["day", "night"] as const;
export const TEACHER_VISIBILITIES = ["PUBLIC", "PRIVATE"] as const;

/** Auth token types (infra; not a DB column). */
export const TOKEN_TTL = {
  session: 60 * 60 * 24 * 30, // 30 days
  passwordReset: 60 * 60, // 1 hour
  emailVerification: 60 * 60 * 48, // 48 hours
} as const;
