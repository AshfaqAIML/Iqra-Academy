import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/server/db";
import { StatCard } from "@/components/ui/StatCard";
import { DataTable } from "@/components/ui/DataTable";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { currentUser } from "@/server/auth/session";
import { hasPermission } from "@/server/auth/guards";

export const metadata: Metadata = {
  title: "انتظامی ڈیش بورڈ",
  description: "درسگاہ کے حقیقی اعداد و شمار، مواد کی حالتیں، جائزے کی قطار اور فوری اقدامات۔",
};

const STATUS_LABELS: Record<string, string> = {
  DRAFT: "مسودہ",
  SUBMITTED_FOR_REVIEW: "جائزے کے لیے پیش",
  ACADEMIC_REVIEW: "علمی جائزہ",
  LANGUAGE_REVIEW: "لسانی جائزہ",
  APPROVED: "منظور",
  PUBLISHED: "شائع شدہ",
  RETIRED: "ریٹائرڈ",
};

export default function AdminPage() {
  // The session check reads cookies() — a request-time value — so it renders
  // inside a Suspense boundary (Cache Components).
  return (
    <Suspense
      fallback={
        <div dir="rtl" lang="ur" className="mx-auto max-w-6xl px-4 py-24 text-center text-base text-ink-muted">
          …ڈیش بورڈ لوڈ ہو رہا ہے
        </div>
      }
    >
      <AdminDashboard />
    </Suspense>
  );
}

async function AdminDashboard() {
  // Server-side authorization (defense in depth — the proxy only checks the
  // cookie; the page itself verifies the session and a staff permission).
  const user = await currentUser();
  const staffPermissions = ["users.view", "curriculum.create", "lesson.update", "exam.create"] as const;
  const authorized = user !== null && staffPermissions.some((p) => hasPermission(user, p));

  if (!authorized) {
    return (
      <div dir="rtl" lang="ur" className="mx-auto grid max-w-2xl flex-1 place-items-center px-4 py-24 text-center">
        <div className="rounded-lg border border-line bg-surface-raised px-8 py-10 shadow-card">
          <p className="text-5xl text-accent">🔐</p>
          <h1 className="mt-4 text-2xl font-bold text-primary">رسائی محدود ہے</h1>
          <p className="mt-2 text-base leading-8 text-ink-muted">
            یہ حصہ صرف مجاز عملے کے لیے ہے۔ داخل ہو کر دوبارہ کوشش کیجیے — اجازت کی
            تصدیق سرور پر ہی ہوتی ہے، صرف صفحے پر نہیں۔
          </p>
          <Link
            href="/login?next=/admin"
            className="mt-6 inline-block rounded-md bg-primary px-6 py-2.5 text-base font-bold text-on-primary hover:bg-primary-soft"
          >
            داخل ہوں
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
    select: { id: true, nameUr: true },
  });
  const nameById = new Map(subjectRows.map((s) => [s.id, s.nameUr]));
  const lessonsBySubject = bySubjectGroup
    .map((g) => ({ name: nameById.get(g.subjectId) ?? "—", count: g._count._all }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const awaitingReview = submitted + inReview;
  const totalLessons = lessons;

  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: "ہوم", href: "/" }, { label: "انتظامیہ" }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">انتظامی ڈیش بورڈ</h1>
        <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">
          یہ اعداد و شمار براہِ راست درسگاہ کے ڈیٹا بیس سے ہیں۔ مواد کی «مکمل» حالت صرف
          علمی و لسانی جائزے کے بعد ہی ممکن ہے۔
        </p>
      </header>

      {/* 12 prompt §1 statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        <StatCard label="نصابی پروگرام" value={programmes} hint="چار خاندان — پانچ مستقل" />
        <StatCard label="تعلیمی سال" value={years} hint="سبھی پروگراموں میں" />
        <StatCard label="علوم" value={subjects} hint="عالمی کیٹلاگ" />
        <StatCard label="کتابیں" value={books} hint="تصدیق شدہ مصنفین" />
        <StatCard label="ابیات" value={chapters} hint="نصابی کتابوں میں" />
        <StatCard label="اسباق" value={totalLessons} hint="کل ریکارڈز" />
        <StatCard label="شائع شدہ اسباق" value={published} hint="مکمل جائزے کے بعد" />
        <StatCard label="مسودہ اسباق" value={draft} hint="تحریر کے تحت" />
        <StatCard label="جائزے کے منتظر" value={awaitingReview} hint="علمی/لسانی جائزہ" />
        <StatCard label="داخل شدہ طلبہ" value={enrolledStudents} hint="فعال داخلے" />
        <StatCard label="فعال اساتذہ" value={activeTeachers} hint="کردارِ تدریس" />
        <StatCard
          label="امتحانی شماریات"
          value={attempts > 0 && avgScoreAgg._avg.score !== null ? `${Math.round(avgScoreAgg._avg.score ?? 0)}٪` : "—"}
          hint={`${attempts} کوششیں (اوسط اسکور)`}
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* publication funnel */}
        <Card>
          <CardHeader title="مواد کی حالتیں" description="تصدیق اور جائزے کے بغیر کچھ بھی «شائع شدہ» نہیں" />
          <CardBody className="space-y-4">
            {(
              [
                ["PUBLISHED", published],
                ["APPROVED", approved],
                ["SUBMITTED_FOR_REVIEW", submitted],
                ["ACADEMIC_REVIEW + LANGUAGE_REVIEW", inReview],
                ["DRAFT", draft],
              ] as const
            ).map(([label, count]) => (
              <ProgressBar
                key={label}
                value={totalLessons ? (count / totalLessons) * 100 : 0}
                label={`${STATUS_LABELS[label.split(" ")[0]] ?? label} (${count})`}
              />
            ))}
            <p className="text-xs leading-6 text-ink-muted">
              مواد کا سلسلہ: مسودہ → جائزے کے لیے پیش → علمی جائزہ → لسانی جائزہ → منظور →
              شائع۔ شائع شدہ سبق تبدیل نہیں ہو سکتا — تصحیح نیا ورژن بناتی ہے۔
            </p>
          </CardBody>
        </Card>

        {/* lessons by subject — SVG bar chart */}
        <Card>
          <CardHeader title="مضامین کے مطابق اسباق" description="سب سے زیادہ مواد والے علوم" />
          <CardBody>
            <LessonsBarChart data={lessonsBySubject} />
          </CardBody>
        </Card>
      </div>

      {/* quick actions */}
      <Card className="mt-8">
        <CardHeader title="فوری اقدامات" />
        <CardBody className="grid gap-3 sm:grid-cols-3">
          <Link href="/admin/lessons" className="rounded-lg border border-primary/40 bg-primary/5 px-4 py-3 text-center text-base font-bold text-primary hover:bg-primary/10">
            اسباق کا انتظام
          </Link>
          <Link href="/admin/editor" className="rounded-lg border border-primary/40 bg-primary/5 px-4 py-3 text-center text-base font-bold text-primary hover:bg-primary/10">
            سبق ترتیب دیجیے
          </Link>
          <Link href="/admin/curriculum" className="rounded-lg border border-primary/40 bg-primary/5 px-4 py-3 text-center text-base font-bold text-primary hover:bg-primary/10">
            نصابی انتظام
          </Link>
          <Link href="/admin/library" className="rounded-lg border border-line bg-surface-raised px-4 py-3 text-center text-base hover:border-primary/40">
            کتب کا انتظام
          </Link>
          <Link href="/admin/reviews" className="rounded-lg border border-line bg-surface-raised px-4 py-3 text-center text-base hover:border-primary/40">
            جائزہ ڈیسک
          </Link>
          <Link href="/admin/import" className="rounded-lg border border-line bg-surface-raised px-4 py-3 text-center text-base hover:border-primary/40">
            بلک درآمد
          </Link>
        </CardBody>
      </Card>

      {/* recent lessons table */}
      <section className="mt-8">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          حالیہ اسباق
        </h2>
        <DataTable
          caption="ڈیٹا بیس کی تازہ ترین تحریریں — ہر تبدیلی ورژن بنتا ہے۔"
          columns={[
            { key: "title", header: "سبق" },
            { key: "book", header: "کتاب" },
            { key: "status", header: "حالت" },
            { key: "action", header: "اقدام" },
          ]}
          rows={recentLessons.map((l) => ({
            title: `${l.titleUr} (${l.uniqueLessonCode})`,
            book: l.book.titleUr,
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
                {STATUS_LABELS[l.publicationStatus] ?? l.publicationStatus}
              </span>
            ),
            action: (
              <Link href={`/admin/lessons/${l.id}`} className="text-primary hover:underline">
                ترمیم
              </Link>
            ),
          }))}
        />
      </section>
    </div>
  );
}

/** RTL-friendly horizontal SVG bar chart (no external chart dependency). */
function LessonsBarChart({ data }: { data: { name: string; count: number }[] }) {
  if (data.length === 0) {
    return <p className="py-6 text-center text-sm text-ink-muted">ابھی کوئی سبق ریکارڈ نہیں ہے۔</p>;
  }
  const max = Math.max(...data.map((d) => d.count));
  const width = 100;
  return (
    <div className="space-y-2.5" dir="rtl">
      {data.map((d) => (
        <div key={d.name} className="flex items-center gap-3">
          <span className="w-28 shrink-0 truncate text-sm text-ink-muted">{d.name}</span>
          <div className="relative h-6 flex-1 overflow-hidden rounded-md bg-surface-alt">
            <div
              className="absolute inset-y-0 right-0 rounded-md bg-primary/80"
              style={{ width: `${max ? (d.count / max) * width : 0}%` }}
              aria-label={`${d.name}: ${d.count}`}
            />
            <span className="absolute inset-y-0 right-2 flex items-center text-xs font-bold text-ink">
              {d.count}
            </span>
          </div>
        </div>
      ))}
      <p className="text-xs text-ink-muted">حسبِ مضمون اسباق کی تعداد (سب سے زیادہ ۸ علوم)۔</p>
    </div>
  );
}
