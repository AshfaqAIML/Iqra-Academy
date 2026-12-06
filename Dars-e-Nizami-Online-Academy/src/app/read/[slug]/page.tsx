import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getPublishedLesson, lessonNeighbours, staticParams } from "@/server/queries/catalog";
import { DbLessonBlocks } from "@/components/learn/DbLessonBlocks";
import { LessonNavigation } from "@/components/learn/LessonNavigation";
import { VideoEmbed } from "@/components/learn/VideoEmbed";
import { ReaderShell } from "@/components/reader/ReaderShell";
import { ToastProvider } from "@/components/ui/Toast";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const { lessonCodes } = await staticParams();
  return lessonCodes.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const lesson = await getPublishedLesson(slug);
  if (!lesson) return { title: "سبق موجود نہیں" };
  return {
    title: lesson.titleUr,
    description: `${lesson.book.titleUr} — ${lesson.subject.nameUr} کا سبق: ${lesson.titleUr}`,
  };
}

/** YouTube id extraction for optional video resources. */
function youtubeId(url: string): string | null {
  const m = url.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{6,})/);
  return m ? m[1] : null;
}

/** Legacy design-phase lesson URLs → stable lesson codes. */
const LEGACY_CODES: Record<string, string> = {
  "mizan-as-sarf-01": "SARF-MZ-CH01-L01",
  "mizan-as-sarf-02": "SARF-MZ-CH01-L02",
};

export default async function ReadLessonPage({ params }: Props) {
  const { slug } = await params;
  const legacy = LEGACY_CODES[slug.toLowerCase()];
  if (legacy) redirect(`/read/${legacy}`);
  const lesson = await getPublishedLesson(slug);
  if (!lesson) notFound();

  const objectives = (lesson.learningObjectivesUr as string[] | null) ?? undefined;

  // prev/next within the same book (published only)
  const siblings = await lessonNeighbours(lesson.bookId, lesson.orderIndex);

  return (
    <div dir="rtl" lang="ur">
      <div className="mx-auto max-w-3xl px-4 pt-8">
        <Breadcrumbs
          items={[
            { label: "ہوم", href: "/" },
            { label: "کتب خانہ", href: "/library" },
            { label: lesson.book.titleUr, href: `/library/${lesson.book.slug}` },
            ...(lesson.chapter
              ? [{ label: lesson.chapter.titleUr, href: `/library/${lesson.book.slug}/chapters` }]
              : []),
            { label: lesson.titleUr },
          ]}
        />

        <header className="mb-2">
          <h1 className="text-3xl font-bold leading-[1.9] text-primary">{lesson.titleUr}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-muted">
            <Link href={`/library/${lesson.book.slug}`} className="hover:text-primary">
              {lesson.book.titleUr}
            </Link>
            {lesson.chapter && <span>{lesson.chapter.titleUr}</span>}
            <span>تقریباً {lesson.estimatedDurationMinutes} منٹ مطالعہ</span>
            <Link href={`/subjects/${lesson.subject.slug}`} className="hover:text-primary">
              {lesson.subject.nameUr}
            </Link>
          </div>
        </header>
      </div>

      <ToastProvider>
        <ReaderShell
          slug={lesson.uniqueLessonCode}
          titleUr={lesson.titleUr}
          statusLabelUr="شائع شدہ سبق"
        >
          <DbLessonBlocks blocks={lesson.blocks} objectives={objectives} />

          {lesson.videos.length > 0 && (
            <section className="mt-10">
              <h2 className="mb-3 flex items-center gap-3 text-xl font-bold text-primary">
                <span aria-hidden className="gold-rule inline-block w-8" />
                اختیاری ویڈیو
              </h2>
              {lesson.videos.map((v) => {
                const id = youtubeId(v.youtubeUrl);
                return id ? (
                  <VideoEmbed key={v.id} videoId={id} title={v.titleUr} />
                ) : null;
              })}
            </section>
          )}

          <LessonNavigation
            prev={siblings.prev ? { slug: siblings.prev.uniqueLessonCode, titleUr: siblings.prev.titleUr } : undefined}
            next={siblings.next ? { slug: siblings.next.uniqueLessonCode, titleUr: siblings.next.titleUr } : undefined}
          />
        </ReaderShell>
      </ToastProvider>
    </div>
  );
}
