import {createNavigation} from "next-intl/navigation";
import {routing} from "./routing";

/**
 * Locale-aware navigation (§5, §7): Link/useRouter/usePathname/redirect all
 * keep or swap the locale segment. Switching locale with the same pathname
 * preserves the user's exact page (§1 — no reload to the homepage).
 */
export const {Link, redirect, usePathname, useRouter, getPathname} =
  createNavigation(routing);
