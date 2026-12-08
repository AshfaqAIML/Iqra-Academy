import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { prisma } from "@/server/db";
import { DataTable } from "@/components/ui/DataTable";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LessonCreateForm } from "@/components/admin/LessonCreateForm";

export const metadata: Metadata = {
  title: "اسباق کا انتظام",
  description: "اسباق کی فہرست، اشاعتی حالتیں، ترتیب اور نئے سبق کی تشکیل۔",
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

export default function AdminLessonsPage() {
  return (
    <Suspense
      fallback={
        <div dir="rtl" lang="ur" className="mx-auto max-w-6xl px-4 py-24 text-center text-base text-ink-muted">
          …اسباق لوڈ ہو رہے ہیں
        </div>
      }
    >
      <AdminLessons />
    </Suspense>
  );
}

async function AdminLessons() {
  const [lessons, books, subjects] = await Promise.all([
    prisma.lesson.findMany({
      where: { deletedAt: null },
      orderBy: { updatedAt: "desc" },
      take: 50,
      select: {
        id: true, titleUr: true, uniqueLessonCode: true, orderIndex: true,
        publicationStatus: true, updatedAt: true,
        book: { select: { titleUr: true } },
        subject: { select: { nameUr: true } },
      },
    }),
    prisma.book.findMany({
      where: { deletedAt: null },
      select: {
        id: true, titleUr: true, slug: true,
        chapters: { where: { deletedAt: null }, select: { id: true, orderIndex: true, titleUr: true } },
      },
      orderBy: { titleUr: "asc" },
    }),
    prisma.subject.findMany({ where: { deletedAt: null }, select: { id: true, nameUr: true } }),
  ]);

  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: "ہوم", href: "/" },
          { label: "انتظامی سیکشن", href: "/admin" },
          { label: "اسباق کا انتظام" },
        ]}
      />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">اسباق کا انتظام</h1>
        <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">
          نئے سبق کی تشکیل، ترتیب نمبر اور اشاعتی سلسلہ: مسودہ → جائزے کے لیے پیش → علمی
          جائزہ → لسانی جائزہ → منظور → شائع۔ ہر محفوظ کرنے پر نیا ورژن بنتا ہے۔
        </p>
      </header>

      <LessonCreateForm books={books} subjects={subjects} />

      <section className="mt-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          اسباق ({lessons.length})
        </h2>
        <DataTable
          caption="ڈیٹا بیس کے سبق ریکارڈز — ترمیم کے لیے کھولیے۔"
          columns={[
            { key: "title", header: "سبق" },
            { key: "book", header: "کتاب" },
            { key: "order", header: "ترتیب" },
            { key: "status", header: "حالت" },
            { key: "action", header: "اقدام" },
          ]}
          rows={lessons.map((l) => ({
            title: `${l.titleUr} (${l.uniqueLessonCode})`,
            book: `${l.book.titleUr} · ${l.subject.nameUr}`,
            order: l.orderIndex,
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
                ایڈیٹر کھولیں
              </Link>
            ),
          }))}
        />
      </section>
    </div>
  );
}
