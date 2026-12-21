import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { currentUser } from "@/server/auth/session";
import { myHistory } from "@/server/queries/student";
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
  return { title: t("sections.history.title"), description: t("historyMetaDescription") };
}

async function HistoryList({ locale, searchParams }: { locale: AppLocale; searchParams: Promise<{ page?: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? "1") || 1);
  const { rows, total, pages } = await myHistory(user.id, page);

  const [t, tCommon] = await Promise.all([
    getTranslations({ locale, namespace: "study" }),
    getTranslations({ locale, namespace: "common" }),
  ]);
  const dateLocale = locale === "ur" ? "ur-PK" : "en-GB";

  if (total === 0) {
    return <EmptyState title={t("historyEmptyTitle")} body={t("historyEmptyBody")} />;
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-muted tabular-nums">
        {t("totalHistory", { total })} · {tCommon("page", { current: page, total: pages })}
      </p>
      <ul className="space-y-3">
        {rows.map((h) => (
          <li
            key={h.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface-raised px-4 py-3 shadow-card"
          >
            <div className="min-w-0">
              <Link href={`/read/${h.lesson.uniqueLessonCode}`} className="font-bold hover:text-primary">
                <span dir="rtl" lang="ur" className="font-urdu">{h.lesson.titleUr}</span>
              </Link>
              <p className="mt-1 text-xs text-ink-muted">
                <span dir="rtl" lang="ur" className="font-urdu">{h.lesson.book?.titleUr ?? ""}</span>
                {" · "}
                {new Date(h.openedAt).toLocaleString(dateLocale, { dateStyle: "medium", timeStyle: "short" })}
                {h.lastSeenBlock ? ` · ${t("lastSeenBlock", { index: h.lastSeenBlock })}` : ""}
                {h.secondsSpent ? ` · ${t("minutes", { minutes: Math.max(1, Math.round(h.secondsSpent / 60)) })}` : ""}
              </p>
            </div>
            <Link href={`/read/${h.lesson.uniqueLessonCode}`} className="text-xs font-bold text-accent">
              {t("reopenBtn")}{" "}
              <span aria-hidden className="rtl:hidden">→</span>
              <span aria-hidden className="ltr:hidden">←</span>
            </Link>
          </li>
        ))}
      </ul>
      <nav className="flex items-center justify-between gap-3 text-sm" aria-label={t("pagesAria")}>
        {page > 1 ? (
          <Link href={`/study/history?page=${page - 1}`} className="flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 hover:bg-surface-alt">
            <span aria-hidden className="rtl:hidden">←</span>
            <span aria-hidden className="ltr:hidden">→</span>
            {tCommon("previous")}
          </Link>
        ) : (
          <span />
        )}
        {page < pages ? (
          <Link href={`/study/history?page=${page + 1}`} className="flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 hover:bg-surface-alt">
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

export default async function HistoryPage({ params, searchParams }: PageProps) {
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
          { label: t("sections.history.title") },
        ]}
      />
      <h1 className="mb-2 text-3xl font-bold text-primary">{t("sections.history.title")}</h1>
      <p className="mb-8 text-sm leading-7 text-ink-muted">{t("historyLead")}</p>
      <Suspense fallback={<p className="py-16 text-center text-base text-ink-muted">{tCommon("loading")}</p>}>
        <HistoryList locale={locale} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
