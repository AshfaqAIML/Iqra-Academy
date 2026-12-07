import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import {
  getPublishedLesson,
  lessonCurriculumContext,
  lessonNeighbours,
  staticParams,
} from "@/server/queries/catalog";
import { listLessonVideos } from "@/server/queries/library";
import { LessonReader } from "@/components/learn/LessonReader";
import { cacheLife } from "next/cache";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Link, redirect } from "@/i18n/navigation";
import { pickName, pickTitle, type AppLocale } from "@/i18n/content";

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateStaticParams() {
  const { lessonCodes } = await staticParams();
  return lessonCodes.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as AppLocale;
  const [t, lesson] = await Promise.all([
    getTranslations({ locale, namespace: "reader" }),
    getPublishedLesson(slug),
  ]);
  if (!lesson) return { title: t("metadataNotFound") };
  return {
    title: lesson.titleUr,
    description: t("metadataDescription", {
      book: lesson.book.titleUr,
      subject: lesson.subject.nameUr,
      title: lesson.titleUr,
    }),
  };
}

/** Legacy design-phase lesson URLs → stable lesson codes. */
const LEGACY_CODES: Record<string, string> = {
  "mizan-as-sarf-01": "SARF-MZ-CH01-L01",
  "mizan-as-sarf-02": "SARF-MZ-CH01-L02",
};

/** Urdu/Arabic script test — chapter titles follow their recorded language. */
const isUrdu = (s: string) => /[؀-ۿ]/.test(s);

export default async function ReadLessonPage({ params }: Props) {
  // Page-level cache profile: a lesson's reader page must become readable
  // soon after publication — a notFound() render for a not-yet-published
  // code must not stay cached for hours (Prompt 7 §5 progress freshness).
  "use cache";
  cacheLife("minutes");
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as AppLocale;
  const legacy = LEGACY_CODES[slug.toLowerCase()];
  if (legacy) redirect({ href: `/read/${legacy}`, locale });
  setRequestLocale(locale);
  const lesson = await getPublishedLesson(slug);
  if (!lesson) notFound();

  const [t, tCommon, tNav, siblings, placements] = await Promise.all([
    getTranslations({ locale, namespace: "reader" }),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "navigation" }),
    lessonNeighbours(lesson.bookId, lesson.orderIndex),
    lessonCurriculumContext(lesson.bookId),
  ]);

  const objectives = (lesson.learningObjectivesUr as string[] | null) ?? null;
  const prerequisitesUr = (lesson.prerequisitesUr as string[] | null) ?? null;
  const chapterTitle = lesson.chapter ? pickTitle(locale, lesson.chapter) : null;

  // §4.19 OPTIONAL_VIDEO section — only PUBLISHED videos render (the
  // per-request query gates drafts out of the reader).
  const lessonVideos = await listLessonVideos(lesson.uniqueLessonCode);

  return (
    <div>
      <div className="mx-auto max-w-6xl px-4 pt-8">
        <Breadcrumbs
          items={[
            { label: tNav("items.home"), href: "/" },
            { label: tNav("items.library"), href: "/library" },
            { label: pickTitle(locale, lesson.book), href: `/library/${lesson.book.slug}` },
            ...(lesson.chapter
              ? [
                  {
                    label: chapterTitle ?? lesson.chapter.titleUr,
                    href: `/library/${lesson.book.slug}/chapters`,
                  },
                ]
              : []),
            { label: lesson.titleUr },
          ]}
        />

        <header className="mb-2">
          <h1 className="text-3xl font-bold leading-[1.9] text-primary font-urdu" dir="rtl" lang="ur">
            {lesson.titleUr}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-muted">
            <Link href={`/library/${lesson.book.slug}`} className="hover:text-primary">
              {pickTitle(locale, lesson.book)}
            </Link>
            {lesson.chapter && (
              <span className={isUrdu(chapterTitle ?? "") ? "font-urdu" : "font-latin"}>{chapterTitle}</span>
            )}
            <span>{t("estimatedReading", { minutes: lesson.estimatedDurationMinutes })}</span>
            <Link href={`/subjects/${lesson.subject.slug}`} className="hover:text-primary">
              {pickName(locale, lesson.subject)}
            </Link>
          </div>
          {/* §4 — the lesson's scholarly content stays in its original
              Arabic/Urdu; this note states that once for EN visitors. */}
          {locale === "en" && (
            <p className="mt-2 text-sm italic text-ink-muted">{tCommon("originalArabicUrduContent")}</p>
          )}
        </header>

        {/* §1 — curriculum placement: programme → year → subject → book → lesson */}
        {placements.length > 0 && (
          <nav
            aria-label={t("curriculumPlacement")}
            className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-line bg-surface-alt/50 px-4 py-2 text-sm"
          >
            <span className="font-bold text-ink-muted">{t("curriculumPlacement")}:</span>
            {placements.slice(0, 3).map((p, i) => (
              <span key={`${p.programme.slug}-${p.yearNumber}`} className="flex flex-wrap items-center gap-x-1">
                {i > 0 && <span className="text-ink-muted">·</span>}
                <Link href={`/programmes/${p.programme.slug}`} className="text-primary hover:underline">
                  {pickTitle(locale, p.programme)}
                </Link>
                <span className="text-ink-muted">
                  {locale === "en" && p.yearTitleEn
                    ? p.yearTitleEn
                    : tCommon("yearLabel", { number: p.yearNumber })}
                </span>
                <Link href={`/subjects/${p.subject.slug}`} className="hover:text-primary">
                  {pickName(locale, p.subject)}
                </Link>
              </span>
            ))}
            {placements.length > 3 && (
              <span className="text-ink-muted">{t("morePlacements", { count: placements.length - 3 })}</span>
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
        subjectNameEn={lesson.subject.nameEn}
        bookTitleUr={lesson.book.titleUr}
        bookTitleEn={lesson.book.titleEn}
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
        videos={lessonVideos.map((v) => ({ titleUr: v.titleUr, youtubeUrl: v.youtubeUrl }))}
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
