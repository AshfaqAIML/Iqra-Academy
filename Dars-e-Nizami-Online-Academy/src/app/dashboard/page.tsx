import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { currentUser } from "@/server/auth/session";
import { programmeOptions, studentOverview } from "@/server/queries/student";
import { programmeSlug } from "@/server/queries/catalog";
import { EnrollmentWidget, type EnrolRow } from "@/components/student/EnrollmentWidget";
import { GoalPlanner, type GoalStats } from "@/components/student/GoalPlanner";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgressBar, ProgressRing } from "@/components/ui/ProgressBar";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "طالب علم ڈیش بورڈ",
  description: "مطالعہ جاری رکھیے، پیش رفت دیکھیے اور امتحان کی تیاری کیجیے۔",
};

const SUBJECT_STATUS_UR: Record<string, string> = {
  NOT_STARTED: "شروع نہیں",
  IN_PROGRESS: "جاری",
  COMPLETED: "مکمل",
  ASSESSMENT_PENDING: "امتحان باقی",
};

const EXAM_SCOPE_UR: Record<string, string> = {
  LESSON: "سبق",
  CHAPTER: "باب",
  MODULE: "ماڈیول",
  SUBJECT: "مضمون",
  BOOK: "کتاب",
  YEAR: "سال",
  FINAL: "نہائی",
};

async function Dashboard() {
  // cookies() → request-time: rendered inside Suspense (Cache Components).
  const user = await currentUser();
  if (!user) redirect("/login");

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

  return (
    <div className="space-y-8">
      {/* ---- welcome + programme status ---- */}
      <Card>
        <CardBody className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-primary">خوش آمدید، {displayName}</h2>
            <p className="mt-1 text-sm leading-7 text-ink-muted">
              {overview.primary ? (
                <>
                  موجودہ پروگرام:{" "}
                  <Link href={overview.primary.programmeUrl} className="font-bold text-primary hover:underline">
                    {overview.primary.enrollment.program.titleUr}
                  </Link>
                  {overview.year ? ` · ${overview.year.titleUr}` : ""}
                </>
              ) : (
                "ابھی کوئی نصابی پروگرام منتخب نہیں — نیچے سے داخلہ لے کر آغاز کیجیے۔"
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <Link href="/study" className="rounded-md border border-line px-3 py-1.5 hover:bg-surface-raised">
              میری مطالعہ لائبریری
            </Link>
            <Link href="/profile" className="rounded-md border border-line px-3 py-1.5 hover:bg-surface-raised">
              میرا پروفائل
            </Link>
          </div>
        </CardBody>
      </Card>

      {/* ---- continue learning + overall progress ---- */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="مطالعہ جاری رکھیے" />
          <CardBody>
            {continueRow ? (
              <Link
                href={`/read/${continueRow.lesson.uniqueLessonCode}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/30 bg-primary/5 px-5 py-4 hover:bg-primary/10"
              >
                <div className="min-w-0">
                  <p className="text-base font-bold text-primary">{continueRow.lesson.titleUr}</p>
                  <p className="mt-1 text-sm text-ink-muted">
                    {continueRow.lesson.book?.titleUr ?? ""} · آخری مطالعہ{" "}
                    {new Date(continueRow.openedAt).toLocaleDateString("ur-PK")}
                  </p>
                </div>
                <span className="rounded-md bg-primary px-4 py-2 text-base text-on-primary">جاری رکھیں</span>
              </Link>
            ) : nextUp ? (
              <Link
                href={`/read/${nextUp.uniqueLessonCode}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed border-line px-5 py-4 hover:border-primary/40"
              >
                <div className="min-w-0">
                  <p className="text-base font-bold text-primary">{nextUp.titleUr}</p>
                  <p className="mt-1 text-sm text-ink-muted">
                    {nextUp.book.titleUr} · آپ کے نصاب کا اگلا سبق
                  </p>
                </div>
                <span className="rounded-md bg-primary px-4 py-2 text-base text-on-primary">آغاز کیجیے</span>
              </Link>
            ) : (
              <EmptyState
                title="ابھی کوئی سبق زیرِ مطالعہ نہیں"
                body="اپنے پروگرام کی کتابیں لائبریری سے کھولیے — مطالعہ شروع ہوتے ہی یہاں نظر آئے گا۔"
              />
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="مجموعی پیش رفت"
            description={overview.year ? `${overview.year.titleUr} کے احاطے میں` : "پروگرام منتخب کیجیے"}
          />
          <CardBody className="flex items-center justify-around gap-4">
            <ProgressRing value={overview.overall.pct} label="اسباق مکمل" />
            <div className="space-y-2 text-sm">
              <p>
                مکمل: <strong className="tabular-nums">{overview.overall.completed}</strong> از{" "}
                <strong className="tabular-nums">{overview.overall.total}</strong>
              </p>
              <p>
                مکمل ابواب: <strong className="tabular-nums">{overview.completedChapters.length}</strong>
              </p>
              <p>
                زیرِ مطالعہ: <strong className="tabular-nums">{overview.inProgress.length}</strong>
              </p>
              <Link href="/study/completed" className="block text-accent hover:underline">
                مکمل اسباق کی فہرست →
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
            title="میرے مضامین"
            description={overview.year ? `${overview.year.titleUr} کے مضامین اور ان کی پیش رفت` : "داخلہ لینے کے بعد ظاہر ہوں گے"}
          />
          <CardBody className="space-y-4">
            {overview.subjects.length === 0 ? (
              <EmptyState title="ابھی کوئی مضمون نہیں" body="پہلے کسی نصابی پروگرام میں داخلہ لیجیے۔" />
            ) : (
              overview.subjects.map((s) => (
                <div key={s.id} className="space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link href={`/subjects/${s.slug}`} className="font-bold hover:text-primary">
                      {s.nameUr}
                    </Link>
                    <span className="rounded-full bg-surface-alt px-2.5 py-0.5 text-xs text-ink-muted">
                      {SUBJECT_STATUS_UR[s.status] ?? s.status}
                      {s.learningHours ? ` · ${s.learningHours} گھنٹے` : ""}
                    </span>
                  </div>
                  <ProgressBar value={s.pct} showValue />
                  <p className="text-xs text-ink-muted tabular-nums">
                    {s.completed} از {s.total} اسباق مکمل
                  </p>
                </div>
              ))
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="حالیہ مطالعہ" description="آخری کھولے گئے اسباق" />
          <CardBody className="space-y-3">
            {overview.recentLessons.length === 0 ? (
              <EmptyState title="ابھی مطالعہ شروع نہیں ہوا" body="کوئی سبق کھولیے — یہاں فہرست بنتی جائے گی۔" />
            ) : (
              overview.recentLessons.map((h) => (
                <Link
                  key={h.id}
                  href={`/read/${h.lesson.uniqueLessonCode}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line px-4 py-3 hover:border-primary/40"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold">{h.lesson.titleUr}</p>
                    <p className="text-xs text-ink-muted">
                      {h.lesson.book?.titleUr ?? ""} ·{" "}
                      {new Date(h.openedAt).toLocaleDateString("ur-PK")}
                    </p>
                  </div>
                  <span className="text-xs text-accent">کھولیے →</span>
                </Link>
              ))
            )}
            <Link href="/study/history" className="block text-sm text-accent hover:underline">
              مکمل مطالعہ تاریخ →
            </Link>
          </CardBody>
        </Card>
      </div>

      {/* ---- completed chapters + pending lessons ---- */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="مکمل ابواب" />
          <CardBody className="space-y-3">
            {overview.completedChapters.length === 0 ? (
              <EmptyState title="ابھی کوئی باب مکمل نہیں" body="باب کے تمام اسباق مکمل ہونے پر یہاں درج ہوگا۔" />
            ) : (
              overview.completedChapters.map((c) => (
                <div key={c.id} className="rounded-lg border border-line px-4 py-3">
                  <p className="font-bold">{c.titleUr}</p>
                  <p className="text-xs text-ink-muted">{c.bookUr}</p>
                </div>
              ))
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="زیرِ التوا اسباق" description="شروع شدہ مگر ابھی مکمل نہیں ہوئے" />
          <CardBody className="space-y-3">
            {overview.inProgress.length === 0 ? (
              <EmptyState
                title="کوئی سبق ادھورا نہیں"
                body="کوئی سبق کھولنا مکمل ہونا نہیں — سبق مکمل کرنے کا فیصلہ ہمیشہ آپ کرتے ہیں۔"
              />
            ) : (
              overview.inProgress.map((l) => (
                <Link
                  key={l.lessonId}
                  href={`/read/${l.code}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-accent/40 bg-accent/5 px-4 py-3 hover:bg-accent/10"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold">{l.titleUr}</p>
                    <p className="text-xs text-ink-muted">
                      {l.bookUr} · آخری سرگرمی {new Date(l.updatedAt).toLocaleDateString("ur-PK")}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-accent">مکمل کیجیے →</span>
                </Link>
              ))
            )}
          </CardBody>
        </Card>
      </div>

      {/* ---- upcoming examinations ---- */}
      <Card>
        <CardHeader title="آنے والے امتحانات" description="آپ کے موجودہ نصابی سال سے متعلق فعال امتحانات" />
        <CardBody className="space-y-3">
          {overview.exams.length === 0 ? (
            <EmptyState
              title="ابھی کوئی امتحان شیڈول نہیں"
              body="امتحانات کی تشکیل کے بعد یہاں اعلان کیے جائیں گے۔"
            />
          ) : (
            overview.exams.map((e) => (
              <div
                key={e.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="font-bold">{e.titleUr}</p>
                  <p className="text-xs text-ink-muted">
                    {EXAM_SCOPE_UR[e.scope] ?? e.scope} · {e.timeLimitMinutes} منٹ · کل نمبر {e.totalMarks} ·
                    کامیابی {e.passingScore}
                  </p>
                </div>
                {e.lastAttempt ? (
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      e.lastAttempt.passed ? "bg-primary/10 text-primary" : "bg-danger/10 text-danger"
                    }`}
                  >
                    {e.lastAttempt.passed
                      ? `کامیاب (${e.lastAttempt.score}/${e.totalMarks})`
                      : `دوبارہ کوشش ممکن (${e.lastAttempt.score}/${e.totalMarks})`}
                  </span>
                ) : (
                  <Link
                    href={e.lesson?.uniqueLessonCode ? `/read/${e.lesson.uniqueLessonCode}` : e.book?.slug ? `/library/${e.book.slug}` : "/library"}
                    className="rounded-md border border-line px-4 py-2 text-sm font-bold text-primary hover:bg-primary/5"
                  >
                    تیاری کیجیے →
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
          <CardHeader title="نشانی شدہ اقتباسات" />
          <CardBody className="space-y-3">
            {overview.recentBookmarks.length === 0 ? (
              <EmptyState
                title="ابھی کوئی نشانی نہیں"
                body="مطالعے کے دوران کسی قطعے کو نشانی بنا لیجیے — یہاں محفوظ رہے گی۔"
              />
            ) : (
              overview.recentBookmarks.map((b) => (
                <Link
                  key={b.id}
                  href={`/read/${b.lesson.uniqueLessonCode}`}
                  className="block rounded-lg border border-line px-4 py-3 hover:border-primary/40"
                >
                  <p className="truncate font-bold">{b.lesson.titleUr}</p>
                  <p className="mt-1 truncate text-xs text-ink-muted">
                    {b.kind === "HIGHLIGHT" ? "ہائی لائٹ" : "نشانی"} · بلاک {b.blockOrderIndex}
                    {b.noteUr ? ` · ${b.noteUr}` : ""}
                  </p>
                </Link>
              ))
            )}
            <Link href="/study/bookmarks" className="block text-sm text-accent hover:underline">
              تمام نشانیاں →
            </Link>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="ذاتی نوٹس" />
          <CardBody className="space-y-3">
            {overview.recentNotes.length === 0 ? (
              <EmptyState
                title="ابھی کوئی نوٹ نہیں"
                body="سبق پڑھتے ہوئے اپنی بات درج کیجیے — نوٹ صرف آپ کو نظر آتے ہیں۔"
              />
            ) : (
              overview.recentNotes.map((n) => (
                <Link
                  key={n.id}
                  href={`/read/${n.lesson.uniqueLessonCode}`}
                  className="block rounded-lg border border-line px-4 py-3 hover:border-primary/40"
                >
                  <p className="truncate text-sm font-bold">{n.lesson.titleUr}</p>
                  <p className="mt-1 line-clamp-2 text-sm leading-7 text-ink-muted">{n.bodyUr}</p>
                </Link>
              ))
            )}
            <Link href="/notes" className="block text-sm text-accent hover:underline">
              تمام نوٹس →
            </Link>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: "ہوم", href: "/" }, { label: "میرا مطالعہ" }]} />
      <h1 className="mb-6 text-3xl font-bold text-primary">طالب علم ڈیش بورڈ</h1>
      <Suspense
        fallback={<p className="py-24 text-center text-base text-ink-muted">…ڈیش بورڈ لوڈ ہو رہا ہے</p>}
      >
        <Dashboard />
      </Suspense>
    </div>
  );
}
