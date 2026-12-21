import type en from "../../messages/en.json";

/**
 * Typed translation keys (Prompt: bilingual platform §5): every t("…") call is
 * checked against the structure of messages/en.json at compile time. The
 * dictionaries are assembled by scripts/i18n-build.mjs from messages/src/.
 */
declare module "next-intl" {
  interface AppConfig {
    Messages: typeof en;
  }
}
