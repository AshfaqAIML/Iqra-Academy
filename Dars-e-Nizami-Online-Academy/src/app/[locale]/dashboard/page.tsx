import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/content";
import { currentUser } from "@/server/auth/session";
import { programmeOptions, studentOverview } from "@/server/queries/student";
import { programmeSlug } from "@/server/queries/catalog";
import { redirect } from "next/navigation";
import { EnrollmentWidget, type EnrolRow } from "@/components/student/EnrollmentWidget";
import { GoalPlanner, type GoalStats } from "@/components/student/GoalPlanner";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgressBar, ProgressRing } from "@/components/ui/ProgressBar";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "student" });
  return { title: t("meta.title"), description: t("meta.description") };
}

/** Directional "forward" arrow (flips with the reading direction). */
function ArrowForward() {
  return (
    <>
      <span aria-hidden className="rtl:hidden">→</span>
      <span aria-hidden className="ltr:hidden">←</span>
    </>
  );
}

async function Dashboard({ locale }: { locale: AppLocale }) {
  // cookies() → request-time: rendered inside Suspense (Cache Components).
  const user = await currentUser();
  if (!user) redirect("/login");

  const [t, tStudy, tNotes, tNav, tProfile] = await Promise.all([
    getTranslations({ locale, namespace: "student" }),
    getTranslations({ locale, namespace: "study" }),
    getTranslations({ locale, namespace: "notes" }),
    getTranslations({ locale, namespace: "navigation.mobileExtras" }),
    getTranslations({ locale, namespace: "profile" }),
  ]);
  const dateLocale = locale === "ur" ? "ur-PK" : "en-GB";

  const overview = await studentOverview(user.id);
  const programmes = await programmeOptions();

  const enrollRows: EnrolRow[] = overview.enrollments.map((e) => ({
    id: e.id,
    programmeId: e.program.id,
    titleUr: e.program.titleUr,
    programmeHref: `/programmes/${programmeSlug(e.program.familyKey, e.program.variantKey)}`,
    startYearNumber: e.startYearNumber,
    status: e.status,
    recognitionStatusUr: e.program.recognitionStatusUr ?? null,
  }));

  const goalStats: GoalStats = {
    hasGoal: Boolean(overview.goal.goal),
    targetLessonsPerDay: overview.goal.goal?.targetLessonsPerDay ?? null,
    targetLessonsPerWeek: overview.goal.goal?.targetLessonsPerWeek ?? null,
    streak: overview.goal.streak,
    todayCompleted: overview.goal.todayCompleted,
    weekCompleted: overview.goal.weekCompleted,
    totalCompleted: overview.goal.totalCompleted,
    totalMinutes: overview.goal.totalMinutes,
    weekSessions: overview.goal.weekSessions,
  };

  const displayName = overview.user?.profile?.displayName ?? user.displayName;
  const continueRow = overview.continueLearning;
  const nextUp = overview.nextLesson;

  const subjectStatus: Record<string, string> = {
    NOT_STARTED: t("subjectStatus.NOT_STARTED"),
    IN_PROGRESS: t("subjectStatus.IN_PROGRESS"),
    COMPLETED: t("subjectStatus.COMPLETED"),
    ASSESSMENT_PENDING: t("subjectStatus.ASSESSMENT_PENDING"),
  };
  const examScope: Record<string, string> = {
    LESSON: t("examScope.LESSON"),
    CHAPTER: t("examScope.CHAPTER"),
    MODULE: t("examScope.MODULE"),
    SUBJECT: t("examScope.SUBJECT"),
    BOOK: t("examScope.BOOK"),
    YEAR: t("examScope.YEAR"),
    FINAL: t("examScope.FINAL"),
  };
  const kindLabel: Record<string, string> = {
    BOOKMARK: tStudy("kind.BOOKMARK"),
    HIGHLIGHT: tStudy("kind.HIGHLIGHT"),
  };

  // The current-year scope line keeps its Urdu word order in Urdu, while the
  // English interface reads naturally — the DB year title is CONTENT and
  // stays Urdu in both locales.
  const yearTitle = (title: string) => (
    <span dir="rtl" lang="ur" className="font-urdu">{title}</span>
  );

  return (
    <div className="space-y-8">
      {/* ---- welcome + programme status ---- */}
      <Card>
        <CardBody className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-primary">{t("welcome", { name: displayName })}</h2>
            <p className="mt-1 text-sm leading-7 text-ink-muted">
              {overview.primary ? (
                <>
                  {t("currentProgramme")}{" "}
                  <Link href={overview.primary.programmeUrl} className="font-bold text-primary hover:underline">
                    <span dir="rtl" lang="ur" className="font-urdu">{overview.primary.enrollment.program.titleUr}</span>
                  </Link>
                  {overview.year ? (
                    <>
                      {" · "}
                      {yearTitle(overview.year.titleUr)}
                    </>
                  ) : ""}
                </>
              ) : (
                t("noProgramme")
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <Link href="/study" className="rounded-md border border-line px-3 py-1.5 hover:bg-surface-raised">
              {tNav("myStudyLibrary")}
            </Link>
            <Link href="/profile" className="rounded-md border border-line px-3 py-1.5 hover:bg-surface-raised">
              {tProfile("title")}
            </Link>
          </div>
        </CardBody>
      </Card>

      {/* ---- continue learning + overall progress ---- */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title={t("continueTitle")} />
          <CardBody>
            {continueRow ? (
              <Link
                href={`/read/${continueRow.lesson.uniqueLessonCode}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/30 bg-primary/5 px-5 py-4 hover:bg-primary/10"
              >
                <div className="min-w-0">
                  <p className="text-base font-bold text-primary font-urdu" dir="rtl" lang="ur">{continueRow.lesson.titleUr}</p>
                  <p className="mt-1 text-sm text-ink-muted" dir="rtl" lang="ur" className-name="font-urdu">
                    <span className="font-urdu">{continueRow.lesson.book?.titleUr ?? ""}</span>
                    {" · "}
                    {t("lastStudied", { date: new Date(continueRow.openedAt).toLocaleDateString(dateLocale) })}
                  </p>
                </div>
                <span className="rounded-md bg-primary px-4 py-2 text-base text-on-primary">{t("continueBtn")}</span>
              </Link>
            ) : nextUp ? (
              <Link
                href={`/read/${nextUp.uniqueLessonCode}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed border-line px-5 py-4 hover:border-primary/40"
              >
                <div className="min-w-0">
                  <p className="text-base font-bold text-primary font-urdu" dir="rtl" lang="ur">{nextUp.titleUr}</p>
                  <p className="mt-1 text-sm text-ink-muted">
                    <span dir="rtl" lang="ur" className="font-urdu">{nextUp.book.titleUr}</span>
                    {" · "}
                    {t("nextUp")}
                  </p>
                </div>
                <span className="rounded-md bg-primary px-4 py-2 text-base text-on-primary">{t("startBtn")}</span>
              </Link>
            ) : (
              <EmptyState title={t("continueEmptyTitle")} body={t("continueEmptyBody")} />
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title={t("overallProgress")}
            description={
              overview.year
                ? locale === "ur"
                  ? <>{yearTitle(overview.year.titleUr)} {t("withinYearSuffix")}</>
                  : <>{t("currentYearLabel")} {yearTitle(overview.year.titleUr)}</>
                : t("chooseProgramme")
            }
          />
          <CardBody className="flex items-center justify-around gap-4">
            <ProgressRing value={overview.overall.pct} label={t("lessonsCompleted")} />
            <div className="space-y-2 text-sm">
              <p>
                {t("completedOfTotal", { completed: overview.overall.completed, total: overview.overall.total })}
              </p>
              <p>{t("completedChaptersCount", { count: overview.completedChapters.length })}</p>
              <p>{t("inProgressCount", { count: overview.inProgress.length })}</p>
              <Link href="/study/completed" className="block text-accent hover:underline">
                {t("viewCompleted")} <ArrowForward />
              </Link>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* ---- enrolment (multi-programme, self-service) ---- */}
      <EnrollmentWidget programmes={programmes} enrollments={enrollRows} />

      {/* ---- subjects + recent lessons ---- */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title={t("subjectsTitle")}
            description={
              overview.year
                ? locale === "ur"
                  ? <>{yearTitle(overview.year.titleUr)} {t("subjectsOfYearSuffix")}</>
                  : <>{t("subjectsOfYearPrefix")} {yearTitle(overview.year.titleUr)}</>
                : t("subjectsEmptyDesc")
            }
          />
          <CardBody className="space-y-4">
            {overview.subjects.length === 0 ? (
              <EmptyState title={t("subjectsEmptyTitle")} body={t("subjectsEmptyBody")} />
            ) : (
              overview.subjects.map((s) => (
                <div key={s.id} className="space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link href={`/subjects/${s.slug}`} className="font-bold hover:text-primary">
                      <span dir="rtl" lang="ur" className="font-urdu">{s.nameUr}</span>
                    </Link>
                    <span className="rounded-full bg-surface-alt px-2.5 py-0.5 text-xs text-ink-muted">
                      {subjectStatus[s.status] ?? s.status}
                      {s.learningHours ? ` · ${t("hoursShort", { hours: s.learningHours })}` : ""}
                    </span>
                  </div>
                  <ProgressBar value={s.pct} showValue />
                  <p className="text-xs text-ink-muted tabular-nums">
                    {t("lessonsCompletedLine", { completed: s.completed, total: s.total })}
                  </p>
                </div>
              ))
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title={t("recentTitle")} description={t("recentDesc")} />
          <CardBody className="space-y-3">
            {overview.recentLessons.length === 0 ? (
              <EmptyState title={t("recentEmptyTitle")} body={t("recentEmptyBody")} />
            ) : (
              overview.recentLessons.map((h) => (
                <Link
                  key={h.id}
                  href={`/read/${h.lesson.uniqueLessonCode}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line px-4 py-3 hover:border-primary/40"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold font-urdu" dir="rtl" lang="ur">{h.lesson.titleUr}</p>
                    <p className="text-xs text-ink-muted">
                      <span dir="rtl" lang="ur" className="font-urdu">{h.lesson.book?.titleUr ?? ""}</span>
                      {" · "}
                      {new Date(h.openedAt).toLocaleDateString(dateLocale)}
                    </p>
                  </div>
                  <span className="text-xs text-accent">{t("open")} <ArrowForward /></span>
                </Link>
              ))
            )}
            <Link href="/study/history" className="block text-sm text-accent hover:underline">
              {t("fullHistory")} <ArrowForward />
            </Link>
          </CardBody>
        </Card>
      </div>

      {/* ---- completed chapters + pending lessons ---- */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title={t("chaptersTitle")} />
          <CardBody className="space-y-3">
            {overview.completedChapters.length === 0 ? (
              <EmptyState title={t("chaptersEmptyTitle")} body={t("chaptersEmptyBody")} />
            ) : (
              overview.completedChapters.map((c) => (
                <div key={c.id} className="rounded-lg border border-line px-4 py-3">
                  <p className="font-bold font-urdu" dir="rtl" lang="ur">{c.titleUr}</p>
                  <p className="text-xs text-ink-muted font-urdu" dir="rtl" lang="ur">{c.bookUr}</p>
                </div>
              ))
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title={t("pendingTitle")} description={t("pendingDesc")} />
          <CardBody className="space-y-3">
            {overview.inProgress.length === 0 ? (
              <EmptyState title={t("pendingEmptyTitle")} body={t("pendingEmptyBody")} />
            ) : (
              overview.inProgress.map((l) => (
                <Link
                  key={l.lessonId}
                  href={`/read/${l.code}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-accent/40 bg-accent/5 px-4 py-3 hover:bg-accent/10"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold font-urdu" dir="rtl" lang="ur">{l.titleUr}</p>
                    <p className="text-xs text-ink-muted">
                      <span dir="rtl" lang="ur" className="font-urdu">{l.bookUr}</span>
                      {" · "}
                      {t("lastActivity", { date: new Date(l.updatedAt).toLocaleDateString(dateLocale) })}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-accent">{t("completeBtn")} <ArrowForward /></span>
                </Link>
              ))
            )}
          </CardBody>
        </Card>
      </div>

      {/* ---- upcoming examinations ---- */}
      <Card>
        <CardHeader title={t("examsTitle")} description={t("examsDesc")} />
        <CardBody className="space-y-3">
          {overview.exams.length === 0 ? (
            <EmptyState title={t("examsEmptyTitle")} body={t("examsEmptyBody")} />
          ) : (
            overview.exams.map((e) => (
              <div
                key={e.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="font-bold font-urdu" dir="rtl" lang="ur">{e.titleUr}</p>
                  <p className="text-xs text-ink-muted">
                    {examScope[e.scope] ?? e.scope} · {tStudy("minutes", { minutes: e.timeLimitMinutes })} ·{" "}
                    {t("totalMarks", { marks: e.totalMarks })} · {t("passingMarks", { marks: e.passingScore })}
                  </p>
                </div>
                {e.lastAttempt ? (
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      e.lastAttempt.passed ? "bg-primary/10 text-primary" : "bg-danger/10 text-danger"
                    }`}
                  >
                    {e.lastAttempt.passed
                      ? t("passed", { score: e.lastAttempt.score, total: e.totalMarks })
                      : t("retake", { score: e.lastAttempt.score, total: e.totalMarks })}
                  </span>
                ) : (
                  <Link
                    href={e.lesson?.uniqueLessonCode ? `/read/${e.lesson.uniqueLessonCode}` : e.book?.slug ? `/library/${e.book.slug}` : "/library"}
                    className="rounded-md border border-line px-4 py-2 text-sm font-bold text-primary hover:bg-primary/5"
                  >
                    {t("prepareBtn")} <ArrowForward />
                  </Link>
                )}
              </div>
            ))
          )}
        </CardBody>
      </Card>

      {/* ---- study planner ---- */}
      <GoalPlanner stats={goalStats} />

      {/* ---- bookmarked passages + personal notes ---- */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title={t("bookmarksTitle")} />
          <CardBody className="space-y-3">
            {overview.recentBookmarks.length === 0 ? (
              <EmptyState title={tStudy("bookmarksEmptyTitle")} body={tStudy("bookmarksEmptyBody")} />
            ) : (
              overview.recentBookmarks.map((b) => (
                <Link
                  key={b.id}
                  href={`/read/${b.lesson.uniqueLessonCode}`}
                  className="block rounded-lg border border-line px-4 py-3 hover:border-primary/40"
                >
                  <p className="truncate font-bold font-urdu" dir="rtl" lang="ur">{b.lesson.titleUr}</p>
                  <p className="mt-1 truncate text-xs text-ink-muted">
                    {kindLabel[b.kind] ?? b.kind} · {tStudy("block", { index: b.blockOrderIndex })}
                    {b.noteUr ? (
                      <>
                        {" · "}
                        <span dir="rtl" lang="ur" className="font-urdu">{b.noteUr}</span>
                      </>
                    ) : ""}
                  </p>
                </Link>
              ))
            )}
            <Link href="/study/bookmarks" className="block text-sm text-accent hover:underline">
              {t("viewAllBookmarks")} <ArrowForward />
            </Link>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title={t("notesTitle")} />
          <CardBody className="space-y-3">
            {overview.recentNotes.length === 0 ? (
              <EmptyState title={tNotes("emptyTitle")} body={tNotes("emptyBody")} />
            ) : (
              overview.recentNotes.map((n) => (
                <Link
                  key={n.id}
                  href={`/read/${n.lesson.uniqueLessonCode}`}
                  className="block rounded-lg border border-line px-4 py-3 hover:border-primary/40"
                >
                  <p className="truncate text-sm font-bold font-urdu" dir="rtl" lang="ur">{n.lesson.titleUr}</p>
                  <p className="font-urdu mt-1 line-clamp-2 text-sm leading-7 text-ink-muted" dir="rtl" lang="ur">{n.bodyUr}</p>
                </Link>
              ))
            )}
            <Link href="/notes" className="block text-sm text-accent hover:underline">
              {t("viewAllNotes")} <ArrowForward />
            </Link>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

export default async function DashboardPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  const [t, tCommon] = await Promise.all([
    getTranslations({ locale, namespace: "student" }),
    getTranslations({ locale, namespace: "common" }),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: tCommon("home"), href: "/" }, { label: t("breadcrumb") }]} />
      <h1 className="mb-6 text-3xl font-bold text-primary">{t("meta.title")}</h1>
      <Suspense fallback={<p className="py-24 text-center text-base text-ink-muted">{t("loading")}</p>}>
        <Dashboard locale={locale} />
      </Suspense>
    </div>
  );
}
