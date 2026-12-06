import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { PROGRAMMES } from "@/data/programmes";
import { SUBJECTS } from "@/data/subjects";
import { BOOKS } from "@/data/books";
import { LESSONS } from "@/data/lessons";
import { EXAMS } from "@/data/exam";
import { chaptersOfBook } from "@/data/chapters";
import { StatCard } from "@/components/ui/StatCard";
import { DataTable } from "@/components/ui/DataTable";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { currentUser } from "@/server/auth/session";
import { hasPermission } from "@/server/auth/guards";

export const metadata: Metadata = {
  title: "انتظامی ڈیش بورڈ",
  description: "تعمیراتی اعداد و شمار، جائزے کی قطار اور فوری اقدامات۔",
};

const STATUS_LABELS: Record<string, string> = {
  demo: "ڈیمانسٹریشن",
  draft: "مسودہ",
  "in-review": "زیرِ جائزہ",
  published: "شائع شدہ",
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

  const totalPlanned = Object.values(chaptersOfBook("mizan-as-sarf")).reduce(
    (n, c) => n + c.plannedLessons,
    0,
  );
  const byStatus = (status: string) => LESSONS.filter((l) => l.status === status).length;

  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: "ہوم", href: "/" }, { label: "انتظامیہ" }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">انتظامی ڈیش بورڈ</h1>
        <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">
          یہ اعداد و شمار اکیڈمی کے موجودہ ڈیٹا کیٹلاگ کے حقیقی سیٹ سے ہیں — بڑھا چڑھا کر پیش
          نہیں کیے گئے۔ مواد کی «مکمل» حالت صرف جائزے کے بعد ہی ممکن ہے۔
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="نصابی پروگرام" value={PROGRAMMES.length} hint="چار خاندان، سات/آٹھ مستقل" />
        <StatCard label="علوم" value={SUBJECTS.length} hint="عالمی کیٹلاگ" />
        <StatCard label="کتابیں" value={BOOKS.length} hint="تصدیق شدہ مصنفین" />
        <StatCard label="اسباق" value={`${LESSONS.length} / ${totalPlanned}`} hint="تیار / منصوبہ بند (میزان الصرف)" />
        <StatCard label="طلبہ" value="۰" hint="اکاؤنٹ سسٹم — مرحلۂ ۳" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="مواد کی حیثیت" description="تصدیق اور جائزے کے بغیر کچھ بھی «شائع شدہ» نہیں" />
          <CardBody className="space-y-4">
            {(["published", "in-review", "draft", "demo"] as const).map((status) => {
              const count = byStatus(status);
              return (
                <ProgressBar
                  key={status}
                  value={totalPlanned ? (count / totalPlanned) * 100 : 0}
                  label={`${STATUS_LABELS[status]} (${count})`}
                />
              );
            })}
            <p className="text-xs leading-6 text-ink-muted">
              فی الحال صرف ڈیمانسٹریشن سبق موجود ہے — حقیقی نصابی مواد علمی جائزے کے مرحلے
              (مرحلۂ ۵ اور ۱۱–۱۲) میں شامل ہوگا۔
            </p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="فوری اقدامات" />
          <CardBody className="grid gap-3 sm:grid-cols-2">
            <Link href="/admin/editor" className="rounded-lg border border-primary/40 bg-primary/5 px-4 py-3 text-center text-base font-bold text-primary hover:bg-primary/10">
              سبق ترتیب دیجیے
            </Link>
            <Link href="/admin/curriculum" className="rounded-lg border border-primary/40 bg-primary/5 px-4 py-3 text-center text-base font-bold text-primary hover:bg-primary/10">
              نصابی انتظام
            </Link>
            <Link href="/library" className="rounded-lg border border-line bg-surface-raised px-4 py-3 text-center text-base hover:border-primary/40">
              کتب کا انتظام
            </Link>
            <Link href="/curricula" className="rounded-lg border border-line bg-surface-raised px-4 py-3 text-center text-base hover:border-primary/40">
              نصاب کا جائزہ
            </Link>
            <Link href="/exam/mizan-as-sarf-01" className="rounded-lg border border-line bg-surface-raised px-4 py-3 text-center text-base hover:border-primary/40">
              نمونہ امتحان دیکھیے
            </Link>
          </CardBody>
        </Card>
      </div>

      <section className="mt-8">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          جائزے کی قطار
        </h2>
        <DataTable
          caption="ڈیمو اسباق ابھی مکمل علمی و لسانی جائزے سے نہیں گزرے۔"
          columns={[
            { key: "title", header: "سبق" },
            { key: "book", header: "کتاب" },
            { key: "status", header: "حالت" },
            { key: "action", header: "اقدام" },
          ]}
          rows={LESSONS.map((l) => ({
            title: l.titleUr,
            book: "میزان الصرف",
            status: (
              <span className="rounded-full bg-warning/10 px-2.5 py-1 text-xs font-bold text-warning">
                {STATUS_LABELS[l.status]}
              </span>
            ),
            action: (
              <Link href={`/read/${l.slug}`} className="text-primary hover:underline">
                کھولیں
              </Link>
            ),
          }))}
        />
      </section>

      <section className="mt-8">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          امتحانات
        </h2>
        <DataTable
          columns={[
            { key: "title", header: "امتحان" },
            { key: "lesson", header: "متصل سبق" },
            { key: "q", header: "سوالات" },
            { key: "time", header: "وقت" },
          ]}
          rows={EXAMS.map((e) => ({
            title: (
              <Link href={`/exam/${e.slug}`} className="text-primary hover:underline">
                {e.titleUr}
              </Link>
            ),
            lesson: e.lessonSlug,
            q: e.questions.length,
            time: `${e.durationMinutes} منٹ`,
          }))}
        />
      </section>
    </div>
  );
}
