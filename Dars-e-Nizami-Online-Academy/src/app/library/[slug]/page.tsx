import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BOOKS, bookBySlug } from "@/data/books";
import { subjectBySlug } from "@/data/subjects";
import { chaptersOfBook } from "@/data/chapters";
import { lessonsOfBook } from "@/data/lessons";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Callout } from "@/components/ui/Callout";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return BOOKS.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const book = bookBySlug(slug);
  return { title: book?.titleUr ?? "کتاب", description: book?.descriptionUr };
}

export default async function BookPage({ params }: Props) {
  const { slug } = await params;
  const book = bookBySlug(slug);
  if (!book) notFound();

  const subject = subjectBySlug(book.subjectSlug);
  const chapters = chaptersOfBook(book.slug);
  const lessons = lessonsOfBook(book.slug);
  const implementedCount = chapters.reduce((n, c) => n + c.implementedLessonSlugs.length, 0);

  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: "ہوم", href: "/" },
          { label: "کتب خانہ", href: "/library" },
          { label: book.titleUr },
        ]}
      />

      <header className="ornament-band rounded-lg border border-line bg-surface-raised p-6 shadow-card md:p-8">
        <p dir="rtl" lang="ar" className="font-arabic text-3xl leading-[2.2] text-primary">
          {book.titleAr}
        </p>
        <h1 className="mt-2 text-2xl font-bold">{book.titleUr}</h1>
        <p className="mt-1 text-base text-ink-muted">{book.authorUr}</p>
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          {subject && (
            <Link href={`/subjects/${subject.slug}`} className="rounded-full bg-primary/10 px-3 py-1 font-bold text-primary">
              {subject.nameUr}
            </Link>
          )}
          <span className="rounded-full bg-surface-alt px-3 py-1">{book.languageUr}</span>
          <span className="rounded-full bg-surface-alt px-3 py-1">{book.levelUr}</span>
          <span className="rounded-full bg-surface-alt px-3 py-1">{book.eraUr}</span>
          {book.verification === "verified" && (
            <span className="rounded-full bg-success/10 px-3 py-1 text-success">معلومات تصدیق شدہ</span>
          )}
        </div>
        <p className="mt-4 max-w-3xl text-base leading-8">{book.descriptionUr}</p>
        {book.verificationNoteUr && (
          <p className="mt-2 text-sm leading-7 text-ink-muted">نوٹ: {book.verificationNoteUr}</p>
        )}
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <section>
          <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
            <span aria-hidden className="gold-rule inline-block w-8" />
            فہرستِ ابواب
          </h2>
          {chapters.length > 0 ? (
            <ol className="space-y-3">
              {chapters.map((c) => (
                <li key={c.order} className="rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-primary">
                      {c.titleUr}
                    </h3>
                    <span className="text-xs text-ink-muted">
                      {c.implementedLessonSlugs.length} / {c.plannedLessons} اسباق
                    </span>
                  </div>
                  {c.proposed && (
                    <span className="mt-1 inline-block rounded-full bg-warning/10 px-2.5 py-0.5 text-xs text-warning">
                      مجوزہ تقسیم
                    </span>
                  )}
                  {c.implementedLessonSlugs.length > 0 && (
                    <ul className="mt-2 space-y-1.5">
                      {c.implementedLessonSlugs.map((ls) => {
                        const lesson = lessons.find((l) => l.slug === ls);
                        if (!lesson) return null;
                        return (
                          <li key={ls}>
                            <Link href={`/read/${ls}`} className="text-base text-accent hover:underline">
                              ← {lesson.titleUr}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              ))}
            </ol>
          ) : (
            <p className="rounded-lg border border-dashed border-line px-5 py-6 text-center text-ink-muted">
              اس کتاب کی ابواب کی تفصیل نصابی مرحلے میں شامل ہوگی۔
            </p>
          )}
        </section>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
            <h3 className="mb-3 text-base font-bold text-primary">کتاب کی معلومات</h3>
            <dl className="space-y-2 text-sm leading-7">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">علم</dt>
                <dd>{subject?.nameUr ?? "—"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">زبان</dt>
                <dd>{book.languageUr}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">درجہ</dt>
                <dd>{book.levelUr}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">مصنف کا دور</dt>
                <dd>{book.eraUr}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">تیار اسباق</dt>
                <dd className="tabular-nums">{implementedCount}</dd>
              </div>
            </dl>
          </div>

          <Link
            href={`/library/${book.slug}/chapters`}
            className="block rounded-lg border border-primary/40 bg-primary/5 px-5 py-3 text-center text-base font-bold text-primary hover:bg-primary/10"
          >
            باب کی فہرست والا صفحہ دیکھیں
          </Link>

          {lessons.length > 0 && (
            <Link
              href={`/read/${lessons[0].slug}`}
              className="block rounded-lg bg-primary px-5 py-3 text-center text-base font-bold text-on-primary hover:bg-primary-soft"
            >
              پہلا سبق پڑھیں
            </Link>
          )}
        </aside>
      </div>

      <div className="mt-8">
        <Callout variant="important" title="کاپی رائٹ کی ذمہ داری">
          اکیڈمی کاپی رائٹ کا مکمل احترام کرتی ہے — ڈاؤن لوڈ یا نقل صرف اجازت شدہ مواد تک محدود
          رہے گی۔ اشاعتیں اور اجازتوں کا ریکارڈ نصابی مرحلے میں مکمل کیا جائے گا۔
        </Callout>
      </div>
    </div>
  );
}
