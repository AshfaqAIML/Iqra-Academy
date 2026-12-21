import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/content";
import { listPublishedLessons } from "@/server/queries/catalog";
import { listPlaylists, listPublishedVideos } from "@/server/queries/library";
import {
  COPYRIGHT_STATUSES,
  COPYRIGHT_STATUS_LABELS_UR,
  VIDEO_LANGUAGES,
  VIDEO_LANGUAGE_LABELS_UR,
  type CopyrightStatus,
  type VideoLanguage,
} from "@/lib/constants/library";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";
import { Callout } from "@/components/ui/Callout";
import { VideoEmbed } from "@/components/learn/VideoEmbed";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const [tNav, tResources] = await Promise.all([
    getTranslations({ locale, namespace: "navigation" }),
    getTranslations({ locale, namespace: "resources" }),
  ]);
  return { title: tNav("items.resources"), description: tResources("description") };
}

export default async function ResourcesPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);

  const [tNav, tResources, tHome, tCommon] = await Promise.all([
    getTranslations({ locale, namespace: "navigation" }),
    getTranslations({ locale, namespace: "resources" }),
    getTranslations({ locale, namespace: "home" }),
    getTranslations({ locale, namespace: "common" }),
  ]);
  const lessons = await listPublishedLessons(12);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Breadcrumbs items={[{ label: tNav("items.home"), href: "/" }, { label: tNav("items.resources") }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{tNav("items.resources")}</h1>
        <p className="mt-3 max-w-3xl text-base leading-8 text-ink-muted">{tResources("lead")}</p>
      </header>

      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          {tResources("toolsTitle")}
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          <li className="rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card">
            <h3 className="text-base font-bold text-primary">{tResources("tools.textSize.title")}</h3>
            <p className="mt-1 text-sm leading-7 text-ink-muted">{tResources("tools.textSize.body")}</p>
          </li>
          <li className="rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card">
            <h3 className="text-base font-bold text-primary">{tResources("tools.nightMode.title")}</h3>
            <p className="mt-1 text-sm leading-7 text-ink-muted">{tResources("tools.nightMode.body")}</p>
          </li>
          <li className="rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card">
            <h3 className="text-base font-bold text-primary">{tResources("tools.bookmarks.title")}</h3>
            <p className="mt-1 text-sm leading-7 text-ink-muted">
              {tResources("tools.bookmarks.body")}{" "}
              <Link href="/notes" className="font-bold text-accent hover:underline">
                {tNav("footer.items.myNotes")}
              </Link>
            </p>
          </li>
          <li className="rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card">
            <h3 className="text-base font-bold text-primary">{tResources("tools.focus.title")}</h3>
            <p className="mt-1 text-sm leading-7 text-ink-muted">{tResources("tools.focus.body")}</p>
          </li>
        </ul>
      </section>

      {/* §3 — real playlist-aware video data, rendered per request */}
      <Suspense
        fallback={
          <p className="rounded-lg border border-dashed border-line px-5 py-8 text-center text-base text-ink-muted">
            {tCommon("loading")}
          </p>
        }
      >
        <VideosSection locale={locale} />
      </Suspense>

      <section className="mt-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          {tHome("sections.lessons")}
        </h2>
        {lessons.length > 0 ? (
          <ul className="space-y-3">
            {lessons.map((l) => (
              <li key={l.id}>
                <Link
                  href={`/read/${l.uniqueLessonCode}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card hover:border-primary/40"
                >
                  <span className="font-urdu text-base font-bold text-primary" dir="rtl" lang="ur">
                    {l.titleUr}
                  </span>
                  <span className="text-sm text-ink-muted">
                    <span className="font-urdu" dir="rtl" lang="ur">
                      {l.book.titleUr}
                    </span>
                    {" · "}
                    {tCommon("minutesApprox", { minutes: l.estimatedDurationMinutes ?? 0 })}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title={tResources("lessonsEmptyTitle")} body={tResources("lessonsEmptyBody")} />
        )}
      </section>

      <div className="mt-8">
        <Callout variant="important" title={tResources("calloutTitle")}>
          {tResources("calloutBody")}
        </Callout>
      </div>
    </div>
  );
}

/** YouTube URL → embed id (VideoEmbed takes the id, not the URL). */
function youtubeId(url: string): string | null {
  const m = url.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{6,})/);
  return m ? m[1] : null;
}

/**
 * Playlist-aware video resources (Prompt 10 §3): playlists first (with their
 * subject link and video count), then videos without a playlist. The player
 * is click-to-load (privacy-conscious youtube-nocookie inside <details>);
 * the thumbnail, language and copyright labels render without any tracker.
 */
async function VideosSection({ locale }: { locale: AppLocale }) {
  const [tResources, tLibrary, playlists, videos] = await Promise.all([
    getTranslations({ locale, namespace: "resources" }),
    getTranslations({ locale, namespace: "library" }),
    listPlaylists(),
    listPublishedVideos({}),
  ]);

  const languageLabel = (code: string) =>
    (VIDEO_LANGUAGES as readonly string[]).includes(code)
      ? VIDEO_LANGUAGE_LABELS_UR[code as VideoLanguage]
      : code;
  const copyrightLabel = (status: string): string => {
    if (!(COPYRIGHT_STATUSES as readonly string[]).includes(status)) return status;
    return locale === "ur"
      ? COPYRIGHT_STATUS_LABELS_UR[status as CopyrightStatus]
      : tLibrary(`copyrightStatus.${status as CopyrightStatus}`);
  };

  const byPlaylist = new Map<string, typeof videos>();
  const standalone: typeof videos = [];
  for (const v of videos) {
    if (v.playlist) {
      const key = v.playlist.id;
      const list = byPlaylist.get(key) ?? [];
      list.push(v);
      byPlaylist.set(key, list);
    } else {
      standalone.push(v);
    }
  }

  return (
    <>
      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          {tResources("playlistsTitle")}
        </h2>
        {playlists.length === 0 ? (
          <EmptyState title={tResources("playlistsEmptyTitle")} body={tResources("playlistsEmptyBody")} />
        ) : (
          <div className="space-y-10">
            {playlists.map((playlist) => (
              <article key={playlist.id} className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
                <h3 className="font-urdu text-lg font-bold text-primary" dir="rtl" lang="ur">
                  {playlist.titleUr}
                </h3>
                {playlist.descriptionUr && (
                  <p className="font-urdu mt-1 text-sm leading-7 text-ink-muted" dir="rtl" lang="ur">
                    {playlist.descriptionUr}
                  </p>
                )}
                <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                  {playlist.subject && (
                    <Link href={`/subjects/${playlist.subject.slug}`} className="text-accent hover:underline">
                      <span className={locale === "en" && playlist.subject.nameEn ? "font-latin" : "font-urdu"}>
                        {locale === "en" && playlist.subject.nameEn ? playlist.subject.nameEn : playlist.subject.nameUr}
                      </span>
                    </Link>
                  )}
                  <span className="text-ink-muted">
                    {tResources("playlistVideos", { count: playlist._count.videos })}
                  </span>
                </p>
                {(byPlaylist.get(playlist.id) ?? []).length > 0 ? (
                  <ul className="mt-4 space-y-4">
                    {(byPlaylist.get(playlist.id) ?? []).map((v) => (
                      <li key={v.id}>
                        <VideoCard
                          video={v}
                          languageLabel={languageLabel(v.language)}
                          copyrightLabel={copyrightLabel(v.copyrightStatus)}
                          watchLabel={tResources("watchInline")}
                          externalLabel={tResources("externalLink")}
                          detailsLabel={tResources("languageLabel")}
                          copyrightName={tResources("copyrightLabel")}
                          locale={locale}
                        />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 rounded-lg border border-dashed border-line px-5 py-4 text-center text-sm text-ink-muted">
                    {tResources("videosEmptyBody")}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {standalone.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
            <span aria-hidden className="gold-rule inline-block w-8" />
            {tResources("standaloneTitle")}
          </h2>
          <ul className="space-y-4">
            {standalone.map((v) => (
              <li key={v.id}>
                <VideoCard
                  video={v}
                  languageLabel={languageLabel(v.language)}
                  copyrightLabel={copyrightLabel(v.copyrightStatus)}
                  watchLabel={tResources("watchInline")}
                  externalLabel={tResources("externalLink")}
                  detailsLabel={tResources("languageLabel")}
                  copyrightName={tResources("copyrightLabel")}
                  locale={locale}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** One published video: thumbnail + click-to-load player + honest labels. */
function VideoCard({
  video,
  languageLabel,
  copyrightLabel,
  watchLabel,
  externalLabel,
  detailsLabel,
  copyrightName,
  locale,
}: {
  video: Awaited<ReturnType<typeof listPublishedVideos>>[number];
  languageLabel: string;
  copyrightLabel: string;
  watchLabel: string;
  externalLabel: string;
  detailsLabel: string;
  copyrightName: string;
  locale: AppLocale;
}) {
  const id = youtubeId(video.youtubeUrl);
  return (
    <details className="overflow-hidden rounded-lg border border-line bg-surface-raised shadow-card">
      <summary className="flex cursor-pointer flex-wrap items-center gap-4 px-4 py-3">
        {video.thumbnailUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- remote YouTube thumbnails, plain img
          <img
            src={video.thumbnailUrl}
            alt={video.titleUr}
            loading="lazy"
            className="h-14 w-24 shrink-0 rounded-md border border-line object-cover"
          />
        ) : (
          <span aria-hidden className="grid h-14 w-24 shrink-0 place-items-center rounded-md border border-dashed border-line bg-surface-alt text-xl text-ink-muted">
            ▶
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="font-urdu block text-base font-bold text-primary" dir="rtl" lang="ur">
            {video.titleUr}
          </span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
            {video.channelName && (
              <span>
                <span className="font-urdu" dir="rtl" lang="ur">
                  {video.channelName}
                </span>
              </span>
            )}
            <span className="rounded-full bg-surface-alt px-2.5 py-0.5">{languageLabel}</span>
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-bold text-primary">{copyrightLabel}</span>
          </span>
        </span>
        <span className="rounded-md border border-primary/40 bg-primary/5 px-3 py-1.5 text-xs font-bold text-primary">
          {watchLabel}
        </span>
      </summary>
      <div className="border-t border-line/70 px-4 py-4">
        {id ? (
          <VideoEmbed videoId={id} title={video.titleUr} />
        ) : (
          // embedding unavailable → the external link is the only route out
          video.externalUrl && (
            <p>
              <a
                href={video.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-accent hover:underline"
              >
                {externalLabel}
              </a>
            </p>
          )
        )}
        {video.descriptionUr && (
          <p className="font-urdu mt-3 text-sm leading-7 text-ink-muted" dir="rtl" lang="ur">
            {video.descriptionUr}
          </p>
        )}
        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
          {video.subject && (
            <Link href={`/subjects/${video.subject.slug}`} className="hover:text-primary">
              <span className={locale === "en" && video.subject.nameEn ? "font-latin" : "font-urdu"}>
                {locale === "en" && video.subject.nameEn ? video.subject.nameEn : video.subject.nameUr}
              </span>
            </Link>
          )}
          {video.book && (
            <Link href={`/library/${video.book.slug}`} className="hover:text-primary">
              <span className="font-urdu" dir="rtl" lang="ur">
                {video.book.titleUr}
              </span>
            </Link>
          )}
          {video.lesson && (
            <Link href={`/read/${video.lesson.uniqueLessonCode}`} className="hover:text-primary">
              <span className="font-urdu" dir="rtl" lang="ur">
                {video.lesson.titleUr}
              </span>
            </Link>
          )}
          {video.externalUrl && (
            <a href={video.externalUrl} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
              {externalLabel}
            </a>
          )}
          <span>
            {detailsLabel}: {languageLabel}
          </span>
          <span>
            {copyrightName}: {copyrightLabel}
          </span>
        </p>
      </div>
    </details>
  );
}
