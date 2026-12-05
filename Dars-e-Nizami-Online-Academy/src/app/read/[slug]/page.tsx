import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LESSONS, lessonBySlug, siblingLessons } from "@/data/lessons";
import { bookBySlug } from "@/data/books";
import { chaptersOfBook } from "@/data/chapters";
import { examsOfLesson } from "@/data/exam";
import { LessonBlockRenderer } from "@/components/learn/LessonBlockRenderer";
import { LessonNavigation } from "@/components/learn/LessonNavigation";
import { VideoEmbed } from "@/components/learn/VideoEmbed";
import { ReaderShell } from "@/components/reader/ReaderShell";
import { ToastProvider } from "@/components/ui/Toast";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return LESSONS.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const lesson = lessonBySlug(slug);
  return { title: lesson?.titleUr ?? "سبق" };
}

export default async function ReadLessonPage({ params }: Props) {
  const { slug } = await params;
  const lesson = lessonBySlug(slug);
  if (!lesson) notFound();

  const book = bookBySlug(lesson.bookSlug)!;
  const chapter = chaptersOfBook(lesson.bookSlug).find((c) => c.order === lesson.chapterOrder);
  const { prev, next } = siblingLessons(lesson);
  const exams = examsOfLesson(lesson.slug);

  return (
    <div dir="rtl" lang="ur">
      <div className="mx-auto max-w-3xl px-4 pt-8">
        <Breadcrumbs
          items={[
            { label: "ہوم", href: "/" },
            { label: "کتب خانہ", href: "/library" },
            { label: book.titleUr, href: `/library/${book.slug}` },
            ...(chapter
              ? [{ label: chapter.titleUr, href: `/library/${book.slug}/chapters` }]
              : []),
            { label: lesson.titleUr },
          ]}
        />

        <header className="mb-2">
          <h1 className="text-3xl font-bold leading-[1.9] text-primary">{lesson.titleUr}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-muted">
            <Link href={`/library/${book.slug}`} className="hover:text-primary">
              {book.titleUr}
            </Link>
            {chapter && <span>{chapter.titleUr}</span>}
            <span>تقریباً {lesson.readMinutes} منٹ مطالعہ</span>
            <span className="rounded-full bg-warning/10 px-2.5 py-0.5 text-xs font-bold text-warning">
              ڈیمانسٹریشن
            </span>
          </div>
        </header>
      </div>

      <ToastProvider>
        <ReaderShell slug={lesson.slug} titleUr={lesson.titleUr} statusLabelUr={lesson.statusLabelUr}>
          <LessonBlockRenderer blocks={lesson.blocks} />

          {/* Optional video resource — never a replacement for the written lesson */}
          <section className="mt-10">
            <h2 className="mb-3 flex items-center gap-3 text-xl font-bold text-primary">
              <span aria-hidden className="gold-rule inline-block w-8" />
              اختیاری ویڈیو
            </h2>
            <VideoEmbed />
          </section>

          {exams.length > 0 && (
            <section className="mt-8 rounded-lg border border-accent/40 bg-accent/5 px-5 py-5">
              <h2 className="text-lg font-bold text-accent">اس سبق کا امتحان</h2>
              <p className="mt-1 text-sm leading-7 text-ink-muted">
                نمونہ امتحان — وقت، اقساطِ سوال اور فی سوال وضاحت کے ساتھ۔
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                {exams.map((e) => (
                  <Link
                    key={e.slug}
                    href={`/exam/${e.slug}`}
                    className="rounded-md bg-accent px-5 py-2 text-base font-bold text-white hover:bg-accent-strong"
                  >
                    {e.titleUr} ←
                  </Link>
                ))}
              </div>
            </section>
          )}

          <LessonNavigation prev={prev} next={next} />
        </ReaderShell>
      </ToastProvider>
    </div>
  );
}
