import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBook, staticParams } from "@/server/queries/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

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
  return { title: book ? `${book.titleUr} — باب کی فہرست` : "باب کی فہرست" };
}

export default async function ChaptersPage({ params }: Props) {
  const { slug } = await params;
  const book = await getBook(slug);
  if (!book) notFound();

  const totalPublished = book.lessons.length;

  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: "ہوم", href: "/" },
          { label: "کتب خانہ", href: "/library" },
          { label: book.titleUr, href: `/library/${book.slug}` },
          { label: "ابواب" },
        ]}
      />

      <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary">{book.titleUr} — باب کی فہرست</h1>
        <p className="mt-2 text-base text-ink-muted">
          {book.chapters.length} ابواب (مجوزہ تقسیم) · شائع شدہ اسباق {totalPublished}
        </p>
        <p className="mt-2 text-sm leading-7 text-ink-muted">
          حتمی فہرستِ ابواب تصدیق شدہ نسخے سے مرتب ہو کر آئے گی؛ اسباق علمی و لسانی جائزے کے
          بعد مرحلہ وار شائع ہوتے ہیں۔
        </p>
      </header>

      <ol className="space-y-4">
        {book.chapters.map((c) => {
          const chapterLessons = book.lessons.filter((l) => l.chapterId === c.id);
          return (
            <li
              key={c.id}
              className="rounded-lg border border-line bg-surface-raised px-6 py-5 shadow-card"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-primary">
                  <span className="me-2 inline-grid size-8 place-items-center rounded-full bg-accent/10 text-sm text-accent">
                    {c.orderIndex}
                  </span>
                  {c.titleUr}
                </h2>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-warning/10 px-2.5 py-0.5 text-xs text-warning">
                    مجوزہ تقسیم
                  </span>
                  <span className="text-sm tabular-nums text-ink-muted">
                    {chapterLessons.length} شائع شدہ
                  </span>
                </div>
              </div>

              {chapterLessons.length > 0 ? (
                <ul className="mt-3 space-y-2">
                  {chapterLessons.map((l, i) => (
                    <li
                      key={l.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-surface-alt/60 px-4 py-3"
                    >
                      <Link
                        href={`/read/${l.uniqueLessonCode}`}
                        className="text-base font-bold text-accent hover:underline"
                      >
                        ← سبق {i + 1}: {l.titleUr}
                      </Link>
                      <span className="text-sm text-ink-muted">
                        {l.estimatedDurationMinutes} منٹ
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 rounded-md border border-dashed border-line px-4 py-3 text-sm text-ink-muted">
                  اس باب کے اسباق تیاری کے مراحل میں ہیں — جائزے کے بعد شائع ہوں گے۔
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
