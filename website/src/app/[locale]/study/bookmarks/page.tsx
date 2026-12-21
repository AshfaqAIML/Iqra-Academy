import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { currentUser } from "@/server/auth/session";
import { myBookmarks } from "@/server/queries/student";
import { StudyItemRemoval } from "@/components/student/StudyItemRemoval";
import { EmptyState } from "@/components/ui/EmptyState";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import type { AppLocale } from "@/i18n/content";

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "study" });
  return { title: t("sections.bookmarks.title"), description: t("bookmarksMetaDescription") };
}

async function BookmarksList({ locale, searchParams }: { locale: AppLocale; searchParams: Promise<{ page?: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? "1") || 1);
  const { rows, total, pages } = await myBookmarks(user.id, { page });

  const [t, tCommon] = await Promise.all([
    getTranslations({ locale, namespace: "study" }),
    getTranslations({ locale, namespace: "common" }),
  ]);
  const kindLabel: Record<string, string> = {
    BOOKMARK: t("kind.BOOKMARK"),
    HIGHLIGHT: t("kind.HIGHLIGHT"),
  };
  const dateLocale = locale === "ur" ? "ur-PK" : "en-GB";

  if (total === 0) {
    return <EmptyState title={t("bookmarksEmptyTitle")} body={t("bookmarksEmptyBody")} />;
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-muted tabular-nums">
        {t("totalBookmarks", { total })} · {tCommon("page", { current: page, total: pages })}
      </p>
      <ul className="space-y-3">
        {rows.map((b) => (
          <li
            key={b.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface-raised px-4 py-3 shadow-card"
          >
            <div className="min-w-0">
              <Link href={`/read/${b.lesson.uniqueLessonCode}`} className="font-bold hover:text-primary">
                <span dir="rtl" lang="ur" className="font-urdu">{b.lesson.titleUr}</span>
              </Link>
              <p className="mt-1 text-xs text-ink-muted">
                <span dir="rtl" lang="ur" className="font-urdu">{b.lesson.book?.titleUr ?? ""}</span>
                {" · "}
                {kindLabel[b.kind] ?? b.kind} · {t("block", { index: b.blockOrderIndex })} ·{" "}
                {new Date(b.createdAt).toLocaleDateString(dateLocale)}
              </p>
              {b.noteUr && <p className="mt-1 text-sm leading-7 text-ink font-urdu" dir="rtl" lang="ur">{b.noteUr}</p>}
            </div>
            <StudyItemRemoval endpoint="/api/bookmarks" id={b.id} label={t("deleteBtn")} />
          </li>
        ))}
      </ul>
      <nav className="flex items-center justify-between gap-3 text-sm" aria-label={t("pagesAria")}>
        {page > 1 ? (
          <Link href={`/study/bookmarks?page=${page - 1}`} className="flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 hover:bg-surface-alt">
            <span aria-hidden className="rtl:hidden">←</span>
            <span aria-hidden className="ltr:hidden">→</span>
            {tCommon("previous")}
          </Link>
        ) : (
          <span />
        )}
        {page < pages ? (
          <Link href={`/study/bookmarks?page=${page + 1}`} className="flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 hover:bg-surface-alt">
            {tCommon("next")}
            <span aria-hidden className="rtl:hidden">→</span>
            <span aria-hidden className="ltr:hidden">←</span>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}

export default async function BookmarksPage({ params, searchParams }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  const [t, tCommon] = await Promise.all([
    getTranslations({ locale, namespace: "study" }),
    getTranslations({ locale, namespace: "common" }),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tCommon("home"), href: "/" },
          { label: t("title"), href: "/study" },
          { label: t("sections.bookmarks.title") },
        ]}
      />
      <h1 className="mb-2 text-3xl font-bold text-primary">{t("sections.bookmarks.title")}</h1>
      <p className="mb-8 text-sm leading-7 text-ink-muted">{t("bookmarksLead")}</p>
      <Suspense fallback={<p className="py-16 text-center text-base text-ink-muted">{tCommon("loading")}</p>}>
        <BookmarksList locale={locale} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
