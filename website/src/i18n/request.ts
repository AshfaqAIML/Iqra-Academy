import {getRequestConfig} from "next-intl/server";
import {hasLocale} from "next-intl";
import {routing} from "./routing";

/**
 * Per-request i18n config (next-intl). Messages come from the built
 * dictionaries in messages/{locale}.json — the ONLY runtime source; they are
 * assembled from the module files under messages/src/ by scripts/i18n-build.mjs.
 */
export default getRequestConfig(async ({requestLocale}) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
