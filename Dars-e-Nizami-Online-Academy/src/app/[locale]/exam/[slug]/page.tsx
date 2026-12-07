import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { EXAMS, examBySlug } from "@/data/exam";
import { lessonBySlug } from "@/data/lessons";
import { subjectBySlug } from "@/data/subjects";
import { ExamPlayer } from "@/components/learn/ExamPlayer";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Link } from "@/i18n/navigation";
import { pickName, type AppLocale } from "@/i18n/content";

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

export function generateStaticParams() {
  return EXAMS.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as AppLocale;
  const t = await getTranslations({ locale, namespace: "exams" });
  const exam = examBySlug(slug);
  return { title: exam?.titleUr ?? t("fallbackTitle") };
}

export default async function ExamPage({ params }: Props) {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const exam = examBySlug(slug);
  if (!exam) notFound();

  const [t, tNav] = await Promise.all([
    getTranslations({ locale, namespace: "exams" }),
    getTranslations({ locale, namespace: "navigation" }),
  ]);
  const lesson = lessonBySlug(exam.lessonSlug);
  const subject = subjectBySlug(exam.subjectSlug);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tNav("items.home"), href: "/" },
          ...(lesson ? [{ label: lesson.titleUr, href: `/read/${lesson.slug}` }] : []),
          { label: exam.titleUr },
        ]}
      />

      <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary font-urdu" dir="rtl" lang="ur">
          {exam.titleUr}
        </h1>
        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-base text-ink-muted">
          <span>{t("questionCount", { count: exam.questions.length })}</span>
          <span>{t("duration", { minutes: exam.durationMinutes })}</span>
          {subject && (
            <span>
              {t("subjectLabel")}
              <Link href={`/subjects/${subject.slug}`} className="text-primary hover:underline">
                {pickName(locale, subject)}
              </Link>
            </span>
          )}
        </p>
      </header>

      <ExamPlayer exam={exam} />
    </div>
  );
}
