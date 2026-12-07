import type { Metadata } from "next";
import Link from "next/link";
import { listBooks, listSubjects } from "@/server/queries/catalog";
import { prisma } from "@/server/db";
import { BookForms } from "@/components/admin/BookForms";
import { DataTable } from "@/components/ui/DataTable";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "کتبوں کا انتظام",
  description: "کتابوں، ابیات اور ایڈیشنوں کا انتظام — مکمل ریکارڈ کے ساتھ۔",
};

export default function AdminLibraryPage() {
  return (
    <Suspense
      fallback={
        <div dir="rtl" lang="ur" className="mx-auto max-w-6xl px-4 py-24 text-center text-base text-ink-muted">
          …کتابخانہ لوڈ ہو رہا ہے
        </div>
      }
    >
      <AdminLibrary />
    </Suspense>
  );
}

async function AdminLibrary() {
  // listBooks/listSubjects are cached; the authors/editions reads are
  // request-time (this page renders behind a Suspense boundary).
  const [books, subjects, authors, editions] = await Promise.all([
    listBooks(),
    listSubjects(),
    prisma.author.findMany({ select: { id: true, nameUr: true }, orderBy: { nameUr: "asc" } }),
    prisma.bookEdition.findMany({
      select: {
        id: true,
        editionLabel: true,
        volumeCount: true,
        licenseStatus: true,
        book: { select: { titleUr: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: "ہوم", href: "/" },
          { label: "انتظامی سیکشن", href: "/admin" },
          { label: "کتبوں کا انتظام" },
        ]}
      />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">کتبوں کا انتظام</h1>
        <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">
          کتاب کا مکمل ریکارڈ: اصل و اردو و انگریزی عنوان، مصنف، علم، تاریخی دور، زبانِ
          اصل، کاپی رائٹ، تصدیقی حالت — نیز ابواب اور ایڈیشن (ناشر، اجزاء، لائسنس، سورس)۔
        </p>
      </header>

      <BookForms
        authors={authors}
        subjects={subjects.map((s) => ({ id: s.id, nameUr: s.nameUr }))}
        books={books.map((b) => ({ id: b.id, titleUr: b.titleUr }))}
      />

      <section className="mt-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          کتابیں ({books.length})
        </h2>
        <div className="overflow-x-auto rounded-lg border border-line bg-surface-raised shadow-card">
          <table className="w-full min-w-[52rem] text-sm">
            <caption className="sr-only">کتابوں کی فہرست مع مصنف، علم اور ابواب</caption>
            <thead className="bg-surface-alt">
              <tr>
                <th scope="col" className="px-4 py-3 text-start font-bold">کتاب</th>
                <th scope="col" className="px-4 py-3 text-start font-bold">مصنف</th>
                <th scope="col" className="px-4 py-3 text-start font-bold">علم</th>
                <th scope="col" className="px-4 py-3 text-start font-bold">زبان</th>
                <th scope="col" className="px-4 py-3 text-start font-bold">کاپی رائٹ</th>
                <th scope="col" className="px-4 py-3 text-start font-bold">ابواب</th>
                <th scope="col" className="px-4 py-3 text-start font-bold">تصدیق</th>
              </tr>
            </thead>
            <tbody>
              {books.map((b) => (
                <tr key={b.id} className="border-t border-line/80">
                  <td className="px-4 py-2.5">
                    <Link href={`/library/${b.slug}`} className="font-bold text-primary hover:underline">
                      {b.titleUr}
                    </Link>
                    <span dir="rtl" lang="ar" className="mt-0.5 block font-arabic text-xs text-ink-muted">
                      {b.titleAr}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">{b.author.nameUr}</td>
                  <td className="px-4 py-2.5">{b.subject.nameUr}</td>
                  <td className="px-4 py-2.5">
                    {b.originalLanguage === "ARABIC" ? "عربی" : b.originalLanguage === "PERSIAN" ? "فارسی" : "اردو"}
                  </td>
                  <td className="px-4 py-2.5">
                    {b.copyrightStatus === "PUBLIC_DOMAIN"
                      ? "عام"
                      : b.copyrightStatus === "LICENSED"
                        ? "لائسنس یافتہ"
                        : "تحقیق جاری"}
                  </td>
                  <td className="px-4 py-2.5 tabular-nums">{b._count.chapters}</td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        b.verificationStatus === "VERIFIED" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"
                      }`}
                    >
                      {b.verificationStatus === "VERIFIED" ? "تصدیق شدہ" : "تحقیق جاری"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          حالیہ ایڈیشن ({editions.length})
        </h2>
        <DataTable
          columns={[
            { key: "book", header: "کتاب" },
            { key: "label", header: "ایڈیشن" },
            { key: "volumes", header: "اجزاء" },
            { key: "license", header: "لائسنس" },
          ]}
          rows={editions.map((e) => ({
            book: e.book.titleUr,
            label: e.editionLabel,
            volumes: e.volumeCount,
            license:
              e.licenseStatus === "PUBLIC_DOMAIN"
                ? "عام"
                : e.licenseStatus === "LICENSED"
                  ? "لائسنس یافتہ"
                  : "تحقیق جاری",
          }))}
        />
      </section>
    </div>
  );
}
