import { useLocale, useTranslations } from "next-intl";

/**
 * Arabic source block — Naskh typography, full diacritics, RTL, with its
 * source attribution line. The Urdu translation is ALWAYS rendered
 * immediately underneath via <UrduTranslationBlock>. Content blocks keep
 * their own script direction and language in every interface locale (§4).
 */
export function ArabicTextBlock({ text, source }: { text: string; source?: string }) {
  return (
    <figure dir="rtl" lang="ar" className="rounded-lg border border-accent/30 bg-surface-alt/70 px-5 py-5">
      <p className="font-arabic arabic-passage text-ink">{text}</p>
      {source && (
        <figcaption dir="rtl" lang="ur" className="mt-3 border-t border-line pt-2 text-sm text-ink-muted font-urdu">
          {source}
        </figcaption>
      )}
    </figure>
  );
}

/** Urdu translation — visually paired with the Arabic block above it. */
export function UrduTranslationBlock({ text }: { text: string }) {
  const t = useTranslations("reader");
  const locale = useLocale();
  return (
    <div dir="rtl" lang="ur" className="rounded-lg border-s-4 border-accent/60 bg-surface-raised px-5 py-4 -mt-1 shadow-card">
      <p className="mb-1 text-xs font-bold text-accent" dir={locale === "en" ? "ltr" : "rtl"}>
        {t("urduTranslation")}
      </p>
      <p className="font-urdu urdu-passage text-ink">{text}</p>
    </div>
  );
}

/** Detailed Urdu explanation of the passage above (content block). */
export function ExplanationBlock({
  title,
  text,
}: {
  title?: string;
  text: string;
}) {
  const t = useTranslations("reader.blockTitles");
  return (
    <section dir="rtl" lang="ur" className="rounded-lg border border-line bg-surface-raised px-5 py-4">
      <h4 className="mb-2 flex items-center gap-2 text-lg font-bold text-primary">
        <span aria-hidden className="text-accent">✦</span>
        {title ?? t("detailedExplanation")}
      </h4>
      <p className="font-urdu urdu-passage text-ink">{text}</p>
    </section>
  );
}

/** Editor's note — clearly distinguished commentary (content block). */
export function EditorNoteBlock({ text }: { text: string }) {
  const t = useTranslations("reader.blockTitles");
  return (
    <aside dir="rtl" lang="ur" className="rounded-md border border-dashed border-ink-muted/40 bg-surface-alt/40 px-4 py-3 text-base leading-8 text-ink-muted">
      <span className="font-bold">{t("note")}</span>
      {text}
    </aside>
  );
}
