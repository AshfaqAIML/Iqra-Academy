import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  getPublishedLesson,
  lessonCurriculumContext,
  lessonNeighbours,
  staticParams,
} from "@/server/queries/catalog";
import { LessonReader } from "@/components/learn/LessonReader";
import { cacheLife } from "next/cache";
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

/** Legacy design-phase lesson URLs → stable lesson codes. */
const LEGACY_CODES: Record<string, string> = {
  "mizan-as-sarf-01": "SARF-MZ-CH01-L01",
  "mizan-as-sarf-02": "SARF-MZ-CH01-L02",
};

export default async function ReadLessonPage({ params }: Props) {
  // Page-level cache profile: a lesson's reader page must become readable
  // soon after publication — a notFound() render for a not-yet-published
  // code must not stay cached for hours (Prompt 7 §5 progress freshness).
  "use cache";
  cacheLife("minutes");
  const { slug } = await params;
  const legacy = LEGACY_CODES[slug.toLowerCase()];
  if (legacy) redirect(`/read/${legacy}`);
  const lesson = await getPublishedLesson(slug);
  if (!lesson) notFound();

  const [siblings, placements] = await Promise.all([
    lessonNeighbours(lesson.bookId, lesson.orderIndex),
    lessonCurriculumContext(lesson.bookId),
  ]);

  const objectives = (lesson.learningObjectivesUr as string[] | null) ?? null;
  const prerequisitesUr = (lesson.prerequisitesUr as string[] | null) ?? null;

  return (
    <div dir="rtl" lang="ur">
      <div className="mx-auto max-w-6xl px-4 pt-8">
        <Breadcrumbs
          items={[
            { label: "ہوم", href: "/" },
            { label: "کتب خانہ", href: "/library" },
            { label: lesson.book.titleUr, href: `/library/${lesson.book.slug}` },
            ...(lesson.chapter
              ? [
                  {
                    label: lesson.chapter.titleUr,
                    href: `/library/${lesson.book.slug}/chapters`,
                  },
                ]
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

        {/* §1 — curriculum placement: programme → year → subject → book → lesson */}
        {placements.length > 0 && (
          <nav
            aria-label="نصابی مقام"
            className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-line bg-surface-alt/50 px-4 py-2 text-sm"
          >
            <span className="font-bold text-ink-muted">نصابی مقام:</span>
            {placements.slice(0, 3).map((p, i) => (
              <span key={`${p.programme.slug}-${p.yearNumber}`} className="flex flex-wrap items-center gap-x-1">
                {i > 0 && <span className="text-ink-muted">·</span>}
                <Link href={`/programmes/${p.programme.slug}`} className="text-primary hover:underline">
                  {p.programme.titleUr}
                </Link>
                <span className="text-ink-muted">سال {p.yearNumber}</span>
                <Link href={`/subjects/${p.subject.slug}`} className="hover:text-primary">
                  {p.subject.nameUr}
                </Link>
              </span>
            ))}
            {placements.length > 3 && (
              <span className="text-ink-muted">+{placements.length - 3} دیگر مقامات</span>
            )}
          </nav>
        )}
      </div>

      <LessonReader
        code={lesson.uniqueLessonCode}
        lessonId={lesson.id}
        titleUr={lesson.titleUr}
        subjectGroupKey={lesson.subject.groupKey}
        subjectNameUr={lesson.subject.nameUr}
        bookTitleUr={lesson.book.titleUr}
        bookTitleAr={lesson.book.titleAr}
        copyrightStatus={lesson.book.copyrightStatus}
        verificationStatus={lesson.book.verificationStatus}
        estimatedMinutes={lesson.estimatedDurationMinutes}
        rows={lesson.blocks.map((b) => ({
          orderIndex: b.orderIndex,
          type: b.type,
          data: b.data,
          sectionKey: b.sectionKey,
        }))}
        objectives={objectives}
        prerequisitesUr={prerequisitesUr}
        editions={lesson.book.editions.map((e) => ({
          editionLabel: e.editionLabel,
          publisherNameUr: e.publisher?.nameUr ?? null,
          yearPublishedGregorian: e.yearPublishedGregorian,
          volumeCount: e.volumeCount,
          licenseStatus: e.licenseStatus,
        }))}
        videos={lesson.videos.map((v) => ({ titleUr: v.titleUr, youtubeUrl: v.youtubeUrl }))}
        prev={
          siblings.prev
            ? { slug: siblings.prev.uniqueLessonCode, titleUr: siblings.prev.titleUr }
            : undefined
        }
        next={
          siblings.next
            ? { slug: siblings.next.uniqueLessonCode, titleUr: siblings.next.titleUr }
            : undefined
        }
      />
    </div>
  );
}
