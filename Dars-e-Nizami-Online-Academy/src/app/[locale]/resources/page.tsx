import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/content";
import { listVideos, listPublishedLessons } from "@/server/queries/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";
import { Callout } from "@/components/ui/Callout";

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
  const [videos, lessons] = await Promise.all([listVideos(24), listPublishedLessons(12)]);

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

      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          {tResources("videosTitle")}
        </h2>
        {videos.length > 0 ? (
          <ul className="grid gap-3 sm:grid-cols-2">
            {videos.map((v) => (
              <li
                key={v.id}
                className="rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card"
              >
                <h3 className="font-urdu text-base font-bold text-primary" dir="rtl" lang="ur">
                  {v.titleUr}
                </h3>
                {v.subject && (
                  <p className="mt-1 font-urdu text-sm text-ink-muted" dir="rtl" lang="ur">
                    {v.subject.nameUr}
                  </p>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title={tResources("videosEmptyTitle")} body={tResources("videosEmptyBody")} />
        )}
      </section>

      <section>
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
