import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BOOKS, bookBySlug } from "@/data/books";
import { chaptersOfBook } from "@/data/chapters";
import { lessonBySlug } from "@/data/lessons";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ProgressBar } from "@/components/ui/ProgressBar";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return BOOKS.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const book = bookBySlug(slug);
  return { title: book ? `${book.titleUr} — باب کی فہرست` : "باب کی فہرست" };
}

export default async function ChaptersPage({ params }: Props) {
  const { slug } = await params;
  const book = bookBySlug(slug);
  if (!book) notFound();

  const chapters = chaptersOfBook(book.slug);
  const totalPlanned = chapters.reduce((n, c) => n + c.plannedLessons, 0);
  const totalDone = chapters.reduce((n, c) => n + c.implementedLessonSlugs.length, 0);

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
          {chapters.length} ابواب · مجموعی منصوبہ بند اسباق {totalPlanned} · تیار شدہ {totalDone}
        </p>
        <div className="mt-4 max-w-md">
          <ProgressBar
            value={totalPlanned ? (totalDone / totalPlanned) * 100 : 0}
            label="کتاب کی تکمیل کی حقیقی حالت"
          />
        </div>
        <p className="mt-2 text-sm text-ink-muted">
          یہ شرح صرف اسی وقت حقیقی ہے جب تک جائزہ شدہ اسباق شائع نہ ہوں — فی الحال ڈیمو اسباق
          مکمل سبق شمار نہیں ہوتے۔
        </p>
      </header>

      <ol className="space-y-4">
        {chapters.map((c) => (
          <li key={c.order} className="rounded-lg border border-line bg-surface-raised px-6 py-5 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-primary">
                <span className="me-2 inline-grid size-8 place-items-center rounded-full bg-accent/10 text-sm text-accent">
                  {c.order}
                </span>
                {c.titleUr}
              </h2>
              <div className="flex items-center gap-2">
                {c.proposed && (
                  <span className="rounded-full bg-warning/10 px-2.5 py-0.5 text-xs text-warning">
                    مجوزہ تقسیم
                  </span>
                )}
                <span className="text-sm tabular-nums text-ink-muted">
                  {c.implementedLessonSlugs.length} / {c.plannedLessons}
                </span>
              </div>
            </div>

            {c.implementedLessonSlugs.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {c.implementedLessonSlugs.map((ls, i) => {
                  const lesson = lessonBySlug(ls);
                  if (!lesson) return null;
                  return (
                    <li key={ls} className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-surface-alt/60 px-4 py-3">
                      <Link href={`/read/${ls}`} className="text-base font-bold text-accent hover:underline">
                        ← سبق {i + 1}: {lesson.titleUr}
                      </Link>
                      <span className="text-sm text-ink-muted">{lesson.readMinutes} منٹ</span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-2 rounded-md border border-dashed border-line px-4 py-3 text-sm text-ink-muted">
                اس باب کے اسباق تیاری کے مراحل میں ہیں — جائزے کے بعد شائع ہوں گے۔
              </p>
            )}

            <div className="mt-3">
              <ProgressBar
                value={c.plannedLessons ? (c.implementedLessonSlugs.length / c.plannedLessons) * 100 : 0}
                showValue
              />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
