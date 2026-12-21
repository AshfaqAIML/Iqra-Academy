import "server-only";
import { cookies } from "next/headers";
import { isAppLocale, type AppLocale } from "@/i18n/routing";
import en from "../../messages/en.json";
import ur from "../../messages/ur.json";

/**
 * Server-side access to the SAME dictionaries the UI uses, for API routes
 * (which have no /ur|/en URL segment). The locale comes from the NEXT_LOCALE
 * cookie — set by the language switcher for guests and on login for members
 * (§6: preference persistence + cross-session sync).
 */
export async function apiLocale(): Promise<AppLocale> {
  const jar = await cookies();
  const value = jar.get("NEXT_LOCALE")?.value;
  return isAppLocale(value) ? value : "ur";
}

export interface ErrorDictionary {
  byCode: Record<string, string>;
  zod: Record<string, string>;
}

export function errorDictionary(locale: AppLocale): ErrorDictionary {
  const dict = (locale === "en" ? en : ur).errors as unknown as ErrorDictionary;
  return { byCode: dict.byCode, zod: dict.zod };
}

/** Localized message for a Zod issue (generic per code — the field-level
 * wording stays with the client forms, which know their own context). */
export function localizeZodIssue(
  issue: { code: string; minimum?: unknown; maximum?: unknown; format?: string },
  zod: Record<string, string>,
): string {
  switch (issue.code) {
    case "too_small":
      return zod.too_small.replace("{minimum}", String(issue.minimum ?? ""));
    case "too_big":
      return zod.too_big.replace("{maximum}", String(issue.maximum ?? ""));
    case "invalid_string":
      return issue.format === "email" ? zod.invalid_email : zod.invalid_string;
    case "invalid_type":
      return zod.invalid_type;
    default:
      return zod.custom;
  }
}
