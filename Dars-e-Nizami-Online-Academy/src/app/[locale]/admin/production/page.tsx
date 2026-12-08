import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/content";
import { currentUser } from "@/server/auth/session";
import { hasPermission } from "@/server/auth/guards";
import {
  productionOverview,
  bookProductionReport,
  lessonQualityReport,
} from "@/server/queries/production";
import { CHAPTER_STATUS_LABELS_UR, EXERCISE_TYPE_LABELS_UR, type ChapterProductionStatus, type ExerciseType } from "@/lib/constants/production";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { StatCard } from "@/components/ui/StatCard";
import { ProgressBar } from "@/components/ui/ProgressBar";

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ book?: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "admin.production" });
  return { title: t("title"), description: t("description") };
}

export default async function AdminProductionPage({ params, searchParams }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const tProd = await getTranslations({ locale, namespace: "admin.production" });
  // The prisma reads (and the awaited searchParams) are request-time — they
  // render inside a Suspense boundary (Cache Components).
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-24 text-center text-base text-ink-muted">
          {tProd("loading")}
        </div>
      }
    >
      <ProductionDesk locale={locale} searchParams={searchParams} />
    </Suspense>
  );
}

const STATUS_STYLES: Record<ChapterProductionStatus, string> = {
  NOT_STARTED: "border-line bg-surface-alt text-ink-muted",
  TOPICS_MAPPED: "border-primary/40 bg-primary/10 text-primary",
  IN_PRODUCTION: "border-accent/40 bg-accent/10 text-accent",
  IN_REVIEW: "border-warning/50 bg-warning/10 text-warning",
  COMPLETE: "border-success/50 bg-success/10 text-success",
};

async function ProductionDesk({ locale, searchParams }: { locale: AppLocale; searchParams: Promise<{ book?: string }> }) {
  const sp = await searchParams;
  const [t, tNav, tNavItems] = await Promise.all([
    getTranslations({ locale, namespace: "admin.production" }),
    getTranslations({ locale, namespace: "admin.nav" }),
    getTranslations({ locale, namespace: "navigation.items" }),
  ]);

  const user = await currentUser();
  if (!user || !hasPermission(user, "lesson.update")) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-primary">{t("denied")}</h1>
      </div>
    );
  }

  const overview = await productionOverview();
  const totals = overview.reduce(
    (acc, b) => ({
      chapters: acc.chapters + b.chapters,
      requiredTopics: acc.requiredTopics + b.requiredTopics,
      coveredTopics: acc.coveredTopics + b.coveredTopics,
      lessonsProduced: acc.lessonsProduced + b.lessonsProduced,
      lessonsPublished: acc.lessonsPublished + b.lessonsPublished,
    }),
    { chapters: 0, requiredTopics: 0, coveredTopics: 0, lessonsProduced: 0, lessonsPublished: 0 },
  );
  const coveragePct = totals.requiredTopics > 0 ? Math.round((totals.coveredTopics / totals.requiredTopics) * 100) : 0;

  const selected = sp.book ?? overview.find((b) => b.lessonsProduced > 0 || b.requiredTopics > 0)?.slug ?? null;
  const report = selected ? await bookProductionReport(selected) : null;
  const quality = report ? await lessonQualityReport(report.book.id) : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs
        items={[
          { label: tNavItems("home"), href: "/" },
          { label: tNav("root"), href: "/admin" },
          { label: t("title") },
        ]}
      />
      <header className="mt-3 mb-6">
        <h1 className="text-2xl font-bold text-primary">{t("title")}</h1>
        <p className="mt-1 text-sm leading-7 text-ink-muted">{t("description")}</p>
      </header>

      {/* Part 7 — platform-wide totals */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label={t("stats.chapters")} value={totals.chapters} />
        <StatCard label={t("stats.requiredTopics")} value={totals.requiredTopics} />
        <StatCard label={t("stats.coveredTopics")} value={`${totals.coveredTopics} / ${totals.requiredTopics}`} />
        <StatCard label={t("stats.lessonsProduced")} value={totals.lessonsProduced} />
        <StatCard label={t("stats.lessonsPublished")} value={totals.lessonsPublished} />
      </div>

      <Card className="mt-6">
        <CardHeader title={t("coverage.title")} description={t("coverage.description", { pct: coveragePct })} />
        <CardBody>
          <ProgressBar value={coveragePct} label={t("coverage.topicCoverage")} />
        </CardBody>
      </Card>

      {/* per-book overview table */}
      <Card className="mt-6">
        <CardHeader title={t("books.title")} />
        <CardBody className="overflow-x-auto p-0">
          <table className="w-full min-w-[48rem] text-sm">
            <thead className="bg-surface-alt text-start">
              <tr className="font-bold">
                <th className="px-4 py-2.5 text-start">{t("books.book")}</th>
                <th className="px-4 py-2.5 text-start">{t("books.chapters")}</th>
                <th className="px-4 py-2.5 text-start">{t("books.topics")}</th>
                <th className="px-4 py-2.5 text-start">{t("books.lessons")}</th>
                <th className="px-4 py-2.5 text-start">{t("books.complete")}</th>
              </tr>
            </thead>
            <tbody>
              {overview.map((b) => {
                const pct = b.requiredTopics > 0 ? Math.round((b.coveredTopics / b.requiredTopics) * 100) : 0;
                return (
                  <tr key={b.slug} className="border-t border-line/80">
                    <td className="px-4 py-2.5" dir="rtl" lang="ur">
                      <Link
                        href={`/admin/production?book=${b.slug}`}
                        className={`font-urdu text-base hover:underline ${selected === b.slug ? "font-bold text-primary" : "text-primary"}`}
                      >
                        {b.titleUr}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5">{b.chapters}</td>
                    <td className="px-4 py-2.5">
                      {b.coveredTopics} / {b.requiredTopics} ({pct}%)
                    </td>
                    <td className="px-4 py-2.5">
                      {b.lessonsPublished} {t("books.published")} · {b.lessonsProduced - b.lessonsPublished} {t("books.draft")}
                    </td>
                    <td className="px-4 py-2.5">{b.chaptersComplete}</td>
                  </tr>
                );
              })}
              {overview.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-ink-muted">
                    {t("books.empty")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardBody>
      </Card>

      {/* chapter-level Part 7 report for the selected book */}
      {report && (
        <Card className="mt-6">
          <CardHeader
            title={t("report.title", { book: report.book.titleUr })}
            description={t("report.description")}
          />
          <CardBody className="space-y-6">
            {report.chapters.map((ch) => (
              <div key={ch.chapterId} className="rounded-lg border border-line bg-surface-raised px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-urdu text-lg font-bold text-primary" dir="rtl" lang="ur">
                    {ch.titleUr}
                  </h3>
                  <span className={`font-urdu rounded-full border px-3 py-0.5 text-xs font-bold ${STATUS_STYLES[ch.status]}`} dir="rtl" lang="ur">
                    {CHAPTER_STATUS_LABELS_UR[ch.status]}
                  </span>
                </div>
                <div className="mt-2 text-sm text-ink-muted">
                  {t("report.topics", {
                    covered: ch.coveredTopics.length,
                    total: ch.requiredTopics.length,
                  })}
                  {" · "}
                  {t("report.lessons", { published: ch.lessonsPublished, total: ch.lessonsTotal })}
                </div>
                {ch.missingTopics.length > 0 && (
                  <div className="mt-3 rounded-md border border-warning/40 bg-warning/5 px-4 py-2" dir="rtl" lang="ur">
                    <span className="font-urdu font-bold text-warning">{t("report.missing")}</span>
                    <ul className="font-urdu mt-1 list-disc space-y-0.5 px-5 text-sm leading-7">
                      {ch.missingTopics.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {ch.lessons.length > 0 && (
                  <table className="mt-3 w-full text-sm">
                    <tbody>
                      {ch.lessons.map((l) => (
                        <tr key={l.id} className="border-t border-line/60">
                          <td className="py-2 pe-2" dir="rtl" lang="ur">
                            <Link href={`/admin/lessons/${l.id}`} className="font-urdu text-base text-primary hover:underline">
                              {l.titleUr}
                            </Link>
                            <span className="ms-2 text-xs text-ink-muted">{l.code}</span>
                          </td>
                          <td className="py-2 text-xs" dir="rtl" lang="ur">
                            {t("report.academic", { s: l.academicReviewStatus })} ·{" "}
                            {t("report.language", { s: l.languageReviewStatus })} ·{" "}
                            {t("report.source", { s: l.sourceVerificationStatus })}
                          </td>
                          <td className="py-2 text-end text-xs font-bold">{l.publicationStatus}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
                {ch.lessons.length === 0 && (
                  <p className="font-urdu mt-3 text-sm text-ink-muted" dir="rtl" lang="ur">
                    {t("report.noLessons")}
                  </p>
                )}
              </div>
            ))}
          </CardBody>
        </Card>
      )}

      {/* quality gate per lesson (Part 2/Part 4) */}
      {report && quality.length > 0 && (
        <Card className="mt-6">
          <CardHeader title={t("quality.title")} description={t("quality.description")} />
          <CardBody className="overflow-x-auto p-0">
            <table className="w-full min-w-[44rem] text-sm">
              <thead className="bg-surface-alt">
                <tr className="font-bold">
                  <th className="px-4 py-2.5 text-start">{t("quality.lesson")}</th>
                  <th className="px-4 py-2.5 text-start">{t("quality.sections")}</th>
                  <th className="px-4 py-2.5 text-start">{t("quality.exercises")}</th>
                  <th className="px-4 py-2.5 text-start">{t("quality.gate")}</th>
                </tr>
              </thead>
              <tbody>
                {quality.map((q) => (
                  <tr key={q.lessonId} className="border-t border-line/80 align-top">
                    <td className="px-4 py-2.5" dir="rtl" lang="ur">
                      <span className="font-urdu text-base">{q.titleUr}</span>
                      <span className="ms-2 text-xs text-ink-muted">{q.code}</span>
                    </td>
                    <td className="px-4 py-2.5 text-xs">
                      {q.sectionsMissing.length === 0 ? (
                        <span className="font-bold text-success">{t("quality.sectionsOk")}</span>
                      ) : (
                        <span className="text-warning">{q.sectionsMissing.join(", ")}</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-xs">
                      {q.exerciseCount} ·{" "}
                      {q.exerciseTypes
                        .map((e) => EXERCISE_TYPE_LABELS_UR[e as ExerciseType] ?? e)
                        .join(" / ")}
                    </td>
                    <td className="px-4 py-2.5">
                      {q.passesGate ? (
                        <span className="rounded-full border border-success/50 bg-success/10 px-3 py-0.5 text-xs font-bold text-success">
                          {t("quality.pass")}
                        </span>
                      ) : (
                        <span className="rounded-full border border-warning/50 bg-warning/10 px-3 py-0.5 text-xs font-bold text-warning">
                          {t("quality.fail")}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
