import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBook, staticParams } from "@/server/queries/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Callout } from "@/components/ui/Callout";
import { BookStudyPanel } from "@/components/learn/BookStudyPanel";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const { bookSlugs } = await staticParams();
  return bookSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const book = await getBook(slug);
  return { title: book?.titleUr ?? "کتاب", description: book?.descriptionUr };
}

export default async function BookPage({ params }: Props) {
  const { slug } = await params;
  const book = await getBook(slug);
  if (!book) notFound();

  const languageLabelUr =
    book.originalLanguage === "ARABIC" ? "عربی" : book.originalLanguage === "PERSIAN" ? "فارسی" : "اردو";
  const publishedCount = book.lessons.length;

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
        <p className="mt-1 text-base text-ink-muted">{book.author.nameUr}</p>
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          <Link
            href={`/subjects/${book.subject.slug}`}
            className="rounded-full bg-primary/10 px-3 py-1 font-bold text-primary"
          >
            {book.subject.nameUr}
          </Link>
          <span className="rounded-full bg-surface-alt px-3 py-1">{languageLabelUr}</span>
          {book.academicImportanceUr && (
            <span className="rounded-full bg-surface-alt px-3 py-1">{book.academicImportanceUr}</span>
          )}
          {book.historicalPeriodUr && (
            <span className="rounded-full bg-surface-alt px-3 py-1">{book.historicalPeriodUr}</span>
          )}
          {book.verificationStatus === "VERIFIED" && (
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
          {book.chapters.length > 0 ? (
            <ol className="space-y-3">
              {book.chapters.map((c) => (
                <li
                  key={c.id}
                  className="rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-primary">{c.titleUr}</h3>
                    <span className="text-xs text-ink-muted">
                      {c._count.lessons} شائع شدہ اسباق
                    </span>
                  </div>
                  <span className="mt-1 inline-block rounded-full bg-warning/10 px-2.5 py-0.5 text-xs text-warning">
                    مجوزہ تقسیم — حتمی فہرست تصدیق شدہ نسخے سے
                  </span>
                  {book.lessons
                    .filter((l) => l.chapterId === c.id)
                    .map((l) => (
                      <Link
                        key={l.id}
                        href={`/read/${l.uniqueLessonCode}`}
                        className="mt-2 block text-base text-accent hover:underline"
                      >
                        ← {l.titleUr}
                      </Link>
                    ))}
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
          {/* §5 — search inside this book, continue reading, my progress */}
          <BookStudyPanel
            slug={book.slug}
            firstLessonCode={book.lessons[0]?.uniqueLessonCode ?? null}
          />

          <div className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
            <h3 className="mb-3 text-base font-bold text-primary">کتاب کی معلومات</h3>
            <dl className="space-y-2 text-sm leading-7">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">علم</dt>
                <dd>{book.subject.nameUr}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">زبان</dt>
                <dd>{languageLabelUr}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">درجہ</dt>
                <dd>{book.academicImportanceUr ?? "—"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">مصنف کا دور</dt>
                <dd>{book.historicalPeriodUr ?? "—"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">شائع شدہ اسباق</dt>
                <dd className="tabular-nums">{publishedCount}</dd>
              </div>
            </dl>
          </div>

          <Link
            href={`/library/${book.slug}/chapters`}
            className="block rounded-lg border border-primary/40 bg-primary/5 px-5 py-3 text-center text-base font-bold text-primary hover:bg-primary/10"
          >
            باب کی فہرست والا صفحہ دیکھیں
          </Link>

          {book.lessons.length > 0 && (
            <Link
              href={`/read/${book.lessons[0].uniqueLessonCode}`}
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
