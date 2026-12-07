import { useTranslations } from "next-intl";

/**
 * Optional YouTube resource — privacy-conscious embed (youtube-nocookie).
 * Videos never replace written lessons; with no video attached the component
 * shows an honest empty state instead of a placeholder. Titles are content
 * (recorded Urdu); the "optional resource" badge is interface.
 */
export function VideoEmbed({ videoId, title }: { videoId?: string; title?: string }) {
  const t = useTranslations("reader");
  if (!videoId) {
    return (
      <div className="rounded-lg border border-dashed border-line bg-surface-alt/40 px-5 py-8 text-center">
        <p className="text-base font-bold text-ink-muted">{t("noVideoTitle")}</p>
        <p className="mt-1 text-sm text-ink-muted">{t("noVideoBody")}</p>
      </div>
    );
  }
  return (
    <figure className="overflow-hidden rounded-lg border border-line bg-surface-raised shadow-card">
      <div className="aspect-video w-full">
        <iframe
          className="size-full"
          src={`https://www.youtube-nocookie.com/embed/${videoId}`}
          title={title ?? t("educationalVideo")}
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>
      <figcaption className="flex flex-wrap items-center gap-2 px-4 py-2 text-sm">
        <span className="rounded-full bg-surface-alt px-2.5 py-0.5 text-xs font-bold text-ink-muted">
          {t("optionalResource")}
        </span>
        {title && (
          <span className="text-ink-muted font-urdu" dir="rtl" lang="ur">
            {title}
          </span>
        )}
      </figcaption>
    </figure>
  );
}
