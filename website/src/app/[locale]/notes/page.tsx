import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { currentUser } from "@/server/auth/session";
import { myNotes } from "@/server/queries/student";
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
  const t = await getTranslations({ locale, namespace: "notes" });
  return { title: t("title"), description: t("metaDescription") };
}

async function NotesList({ locale, searchParams }: { locale: AppLocale; searchParams: Promise<{ page?: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? "1") || 1);
  const { rows, total, pages } = await myNotes(user.id, page);

  const [t, tStudy, tCommon] = await Promise.all([
    getTranslations({ locale, namespace: "notes" }),
    getTranslations({ locale, namespace: "study" }),
    getTranslations({ locale, namespace: "common" }),
  ]);
  const dateLocale = locale === "ur" ? "ur-PK" : "en-GB";

  if (total === 0) {
    return <EmptyState title={t("emptyTitle")} body={t("emptyBody")} />;
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-muted tabular-nums">
        {t("total", { total })} · {tCommon("page", { current: page, total: pages })}
      </p>
      <ul className="space-y-3">
        {rows.map((n) => (
          <li
            key={n.id}
            className="rounded-lg border border-line bg-surface-raised px-4 py-3 shadow-card"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <Link href={`/read/${n.lesson.uniqueLessonCode}`} className="font-bold hover:text-primary">
                  <span dir="rtl" lang="ur" className="font-urdu">{n.lesson.titleUr}</span>
                </Link>
                {n.blockOrderIndex !== null && (
                  <span className="ms-2 text-xs text-ink-muted">{tStudy("block", { index: n.blockOrderIndex })}</span>
                )}
              </div>
              <StudyItemRemoval endpoint="/api/notes" id={n.id} label={tStudy("deleteBtn")} />
            </div>
            <p className="mt-2 whitespace-pre-wrap text-base leading-8 text-ink font-urdu" dir="rtl" lang="ur">{n.bodyUr}</p>
            <p className="mt-2 text-xs text-ink-muted tabular-nums">
              {new Date(n.updatedAt).toLocaleString(dateLocale, { dateStyle: "medium", timeStyle: "short" })}
            </p>
          </li>
        ))}
      </ul>
      <nav className="flex items-center justify-between gap-3 text-sm" aria-label={tStudy("pagesAria")}>
        {page > 1 ? (
          <Link href={`/notes?page=${page - 1}`} className="flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 hover:bg-surface-alt">
            <span aria-hidden className="rtl:hidden">←</span>
            <span aria-hidden className="ltr:hidden">→</span>
            {tCommon("previous")}
          </Link>
        ) : (
          <span />
        )}
        {page < pages ? (
          <Link href={`/notes?page=${page + 1}`} className="flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 hover:bg-surface-alt">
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

export default async function NotesPage({ params, searchParams }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  const [t, tCommon] = await Promise.all([
    getTranslations({ locale, namespace: "notes" }),
    getTranslations({ locale, namespace: "common" }),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tCommon("home"), href: "/" },
          { label: t("libraryCrumb"), href: "/study" },
          { label: t("crumb") },
        ]}
      />
      <h1 className="mb-2 text-3xl font-bold text-primary">{t("title")}</h1>
      <p className="mb-8 text-sm leading-7 text-ink-muted">{t("lead")}</p>
      <Suspense fallback={<p className="py-16 text-center text-base text-ink-muted">{tCommon("loading")}</p>}>
        <NotesList locale={locale} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
