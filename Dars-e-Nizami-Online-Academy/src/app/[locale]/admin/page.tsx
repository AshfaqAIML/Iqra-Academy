import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { pickName, type AppLocale } from "@/i18n/content";
import { prisma } from "@/server/db";
import { StatCard } from "@/components/ui/StatCard";
import { DataTable } from "@/components/ui/DataTable";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { currentUser } from "@/server/auth/session";
import { hasPermission } from "@/server/auth/guards";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "admin.dashboard" });
  return { title: t("title"), description: t("description") };
}

export default async function AdminPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  const tDashboard = await getTranslations({ locale, namespace: "admin.dashboard" });

  // The session check reads cookies() — a request-time value — so it renders
  // inside a Suspense boundary (Cache Components).
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-24 text-center text-base text-ink-muted">
          {tDashboard("loading")}
        </div>
      }
    >
      <AdminDashboard locale={locale} />
    </Suspense>
  );
}

async function AdminDashboard({ locale }: { locale: AppLocale }) {
  const [t, tCommon, tNav, tNavItems, tAcc] = await Promise.all([
    getTranslations({ locale, namespace: "admin.dashboard" }),
    getTranslations({ locale, namespace: "admin.common" }),
    getTranslations({ locale, namespace: "admin.nav" }),
    getTranslations({ locale, namespace: "navigation.items" }),
    getTranslations({ locale, namespace: "navigation.account" }),
  ]);

  // Server-side authorization (defense in depth — the proxy only checks the
  // cookie; the page itself verifies the session and a staff permission).
  const user = await currentUser();
  const staffPermissions = ["users.view", "curriculum.create", "lesson.update", "exam.create"] as const;
  const authorized = user !== null && staffPermissions.some((p) => hasPermission(user, p));

  if (!authorized) {
    return (
      <div className="mx-auto grid max-w-2xl flex-1 place-items-center px-4 py-24 text-center">
        <div className="rounded-lg border border-line bg-surface-raised px-8 py-10 shadow-card">
          <p className="text-5xl text-accent">🔐</p>
          <h1 className="mt-4 text-2xl font-bold text-primary">{t("deniedTitle")}</h1>
          <p className="mt-2 text-base leading-8 text-ink-muted">{t("deniedBody")}</p>
          <Link
            href="/login?next=/admin"
            className="mt-6 inline-block rounded-md bg-primary px-6 py-2.5 text-base font-bold text-on-primary hover:bg-primary-soft"
          >
            {tAcc("login")}
          </Link>
        </div>
      </div>
    );
  }

  const notDeleted = { deletedAt: null } as const;
  const [
    programmes, years, subjects, books, chapters, lessons,
    published, draft, submitted, inReview, approved,
    enrolledStudents, activeTeachers, attempts, avgScoreAgg, bySubjectGroup, recentLessons,
  ] = await Promise.all([
    prisma.curriculumProgram.count({ where: notDeleted }),
    prisma.academicYear.count(),
    prisma.subject.count({ where: notDeleted }),
    prisma.book.count({ where: notDeleted }),
    prisma.bookChapter.count({ where: notDeleted }),
    prisma.lesson.count({ where: notDeleted }),
    prisma.lesson.count({ where: { ...notDeleted, publicationStatus: "PUBLISHED" } }),
    prisma.lesson.count({ where: { ...notDeleted, publicationStatus: "DRAFT" } }),
    prisma.lesson.count({ where: { ...notDeleted, publicationStatus: "SUBMITTED_FOR_REVIEW" } }),
    prisma.lesson.count({
      where: { ...notDeleted, OR: [{ publicationStatus: "ACADEMIC_REVIEW" }, { publicationStatus: "LANGUAGE_REVIEW" }] },
    }),
    prisma.lesson.count({ where: { ...notDeleted, publicationStatus: "APPROVED" } }),
    prisma.enrollment.count({ where: { status: "ACTIVE" } }),
    prisma.userRole.count({ where: { role: { key: "TEACHER" } } }),
    prisma.studentAttempt.count(),
    prisma.studentAttempt.aggregate({ _avg: { score: true } }),
    prisma.lesson.groupBy({ by: ["subjectId"], where: notDeleted, _count: { _all: true } }),
    prisma.lesson.findMany({
      where: notDeleted,
      orderBy: { updatedAt: "desc" },
      take: 8,
      select: {
        id: true, titleUr: true, uniqueLessonCode: true, publicationStatus: true, updatedAt: true,
        book: { select: { titleUr: true } },
      },
    }),
  ]);
  const subjectRows = await prisma.subject.findMany({
    where: notDeleted,
    select: { id: true, nameUr: true, nameEn: true },
  });
  const nameById = new Map(subjectRows.map((s) => [s.id, pickName(locale, s)]));
  const lessonsBySubject = bySubjectGroup
    .map((g) => ({ name: nameById.get(g.subjectId) ?? "—", count: g._count._all }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const awaitingReview = submitted + inReview;
  const totalLessons = lessons;

  // Publication funnel rows: dictionary status labels + live counts.
  const statusLabels: Record<string, string> = {
    DRAFT: tCommon("status.DRAFT"),
    SUBMITTED_FOR_REVIEW: tCommon("status.SUBMITTED_FOR_REVIEW"),
    ACADEMIC_REVIEW: tCommon("status.ACADEMIC_REVIEW"),
    LANGUAGE_REVIEW: tCommon("status.LANGUAGE_REVIEW"),
    APPROVED: tCommon("status.APPROVED"),
    PUBLISHED: tCommon("status.PUBLISHED"),
    RETIRED: tCommon("status.RETIRED"),
  };
  const funnel: [string, string, number][] = [
    ["PUBLISHED", statusLabels.PUBLISHED, published],
    ["APPROVED", statusLabels.APPROVED, approved],
    ["SUBMITTED_FOR_REVIEW", statusLabels.SUBMITTED_FOR_REVIEW, submitted],
    ["IN_REVIEW", t("statuses.inReviewLabel"), inReview],
    ["DRAFT", statusLabels.DRAFT, draft],
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: tNavItems("home"), href: "/" }, { label: tNav("root") }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{t("title")}</h1>
        <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">
          {t("lead")}
        </p>
      </header>

      {/* 12 prompt §1 statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        <StatCard label={t("stats.programmes")} value={programmes} hint={t("stats.programmesHint")} />
        <StatCard label={t("stats.years")} value={years} hint={t("stats.yearsHint")} />
        <StatCard label={t("stats.subjects")} value={subjects} hint={t("stats.subjectsHint")} />
        <StatCard label={t("stats.books")} value={books} hint={t("stats.booksHint")} />
        <StatCard label={t("stats.chapters")} value={chapters} hint={t("stats.chaptersHint")} />
        <StatCard label={t("stats.lessons")} value={totalLessons} hint={t("stats.lessonsHint")} />
        <StatCard label={t("stats.published")} value={published} hint={t("stats.publishedHint")} />
        <StatCard label={t("stats.draft")} value={draft} hint={t("stats.draftHint")} />
        <StatCard label={t("stats.awaitingReview")} value={awaitingReview} hint={t("stats.awaitingReviewHint")} />
        <StatCard label={t("stats.students")} value={enrolledStudents} hint={t("stats.studentsHint")} />
        <StatCard label={t("stats.teachers")} value={activeTeachers} hint={t("stats.teachersHint")} />
        <StatCard
          label={t("stats.exams")}
          value={
            attempts > 0 && avgScoreAgg._avg.score !== null
              ? `${Math.round(avgScoreAgg._avg.score ?? 0)}${locale === "ur" ? "٪" : "%"}`
              : "—"
          }
          hint={t("stats.examsHint", { count: attempts })}
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* publication funnel */}
        <Card>
          <CardHeader title={t("statuses.title")} description={t("statuses.description")} />
          <CardBody className="space-y-4">
            {funnel.map(([key, label, count]) => (
              <ProgressBar
                key={key}
                value={totalLessons ? (count / totalLessons) * 100 : 0}
                label={`${label} (${count})`}
              />
            ))}
            <p className="text-xs leading-6 text-ink-muted">
              {t("statuses.note")}
            </p>
          </CardBody>
        </Card>

        {/* lessons by subject — SVG bar chart */}
        <Card>
          <CardHeader title={t("bySubject.title")} description={t("bySubject.description")} />
          <CardBody>
            <LessonsBarChart data={lessonsBySubject} empty={t("bySubject.empty")} note={t("bySubject.note")} />
          </CardBody>
        </Card>
      </div>

      {/* quick actions */}
      <Card className="mt-8">
        <CardHeader title={t("quickActions.title")} />
        <CardBody className="grid gap-3 sm:grid-cols-3">
          <Link href="/admin/lessons" className="rounded-lg border border-primary/40 bg-primary/5 px-4 py-3 text-center text-base font-bold text-primary hover:bg-primary/10">
            {tNav("lessons")}
          </Link>
          <Link href="/admin/editor" className="rounded-lg border border-primary/40 bg-primary/5 px-4 py-3 text-center text-base font-bold text-primary hover:bg-primary/10">
            {t("quickActions.editor")}
          </Link>
          <Link href="/admin/curriculum" className="rounded-lg border border-primary/40 bg-primary/5 px-4 py-3 text-center text-base font-bold text-primary hover:bg-primary/10">
            {tNav("curriculum")}
          </Link>
          <Link href="/admin/library" className="rounded-lg border border-line bg-surface-raised px-4 py-3 text-center text-base hover:border-primary/40">
            {tNav("library")}
          </Link>
          <Link href="/admin/reviews" className="rounded-lg border border-line bg-surface-raised px-4 py-3 text-center text-base hover:border-primary/40">
            {tNav("reviews")}
          </Link>
          <Link href="/admin/import" className="rounded-lg border border-line bg-surface-raised px-4 py-3 text-center text-base hover:border-primary/40">
            {tNav("import")}
          </Link>
          <Link href="/admin/questions" className="rounded-lg border border-line bg-surface-raised px-4 py-3 text-center text-base hover:border-primary/40">
            {tNav("questions")}
          </Link>
          <Link href="/admin/exams" className="rounded-lg border border-line bg-surface-raised px-4 py-3 text-center text-base hover:border-primary/40">
            {tNav("exams")}
          </Link>
          <Link href="/admin/grading" className="rounded-lg border border-line bg-surface-raised px-4 py-3 text-center text-base hover:border-primary/40">
            {tNav("grading")}
          </Link>
          <Link href="/admin/reports" className="rounded-lg border border-line bg-surface-raised px-4 py-3 text-center text-base hover:border-primary/40">
            {tNav("reports")}
          </Link>
          <Link href="/admin/certificates" className="rounded-lg border border-line bg-surface-raised px-4 py-3 text-center text-base hover:border-primary/40">
            {tNav("certificates")}
          </Link>
          <Link href="/admin/videos" className="rounded-lg border border-line bg-surface-raised px-4 py-3 text-center text-base hover:border-primary/40">
            {tNav("videos")}
          </Link>
          <Link href="/admin/glossary" className="rounded-lg border border-line bg-surface-raised px-4 py-3 text-center text-base hover:border-primary/40">
            {tNav("glossary")}
          </Link>
          <Link href="/admin/production" className="rounded-lg border border-line bg-surface-raised px-4 py-3 text-center text-base hover:border-primary/40">
            {tNav("production")}
          </Link>
        </CardBody>
      </Card>

      {/* recent lessons table */}
      <section className="mt-8">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          {t("recent.title")}
        </h2>
        <DataTable
          caption={t("recent.caption")}
          columns={[
            { key: "title", header: tCommon("lessonLabel") },
            { key: "book", header: tCommon("bookLabel") },
            { key: "status", header: tCommon("statusLabel") },
            { key: "action", header: tCommon("actionsLabel") },
          ]}
          rows={recentLessons.map((l) => ({
            title: (
              <>
                <span dir="rtl" lang="ur" className="font-urdu">{l.titleUr}</span>{" "}
                <span className="font-latin text-xs text-ink-muted">({l.uniqueLessonCode})</span>
              </>
            ),
            book: <span dir="rtl" lang="ur" className="font-urdu">{l.book.titleUr}</span>,
            status: (
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                  l.publicationStatus === "PUBLISHED"
                    ? "bg-success/10 text-success"
                    : l.publicationStatus === "DRAFT"
                      ? "bg-surface-alt text-ink-muted"
                      : "bg-warning/10 text-warning"
                }`}
              >
                {statusLabels[l.publicationStatus] ?? l.publicationStatus}
              </span>
            ),
            action: (
              <Link href={`/admin/lessons/${l.id}`} className="text-primary hover:underline">
                {tCommon("edit")}
              </Link>
            ),
          }))}
        />
      </section>
    </div>
  );
}

/** Direction-neutral horizontal bar chart (no external chart dependency). */
function LessonsBarChart({ data, empty, note }: { data: { name: string; count: number }[]; empty: string; note: string }) {
  if (data.length === 0) {
    return <p className="py-6 text-center text-sm text-ink-muted">{empty}</p>;
  }
  const max = Math.max(...data.map((d) => d.count));
  const width = 100;
  return (
    <div className="space-y-2.5">
      {data.map((d) => (
        <div key={d.name} className="flex items-center gap-3">
          <span className="w-28 shrink-0 truncate text-sm text-ink-muted">{d.name}</span>
          <div className="relative h-6 flex-1 overflow-hidden rounded-md bg-surface-alt">
            <div
              className="absolute inset-y-0 start-0 rounded-md bg-primary/80"
              style={{ width: `${max ? (d.count / max) * width : 0}%` }}
              aria-label={`${d.name}: ${d.count}`}
            />
            <span className="absolute inset-y-0 start-2 flex items-center text-xs font-bold text-ink">
              {d.count}
            </span>
          </div>
        </div>
      ))}
      <p className="text-xs text-ink-muted">{note}</p>
    </div>
  );
}
