import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EXAMS, examBySlug } from "@/data/exam";
import { lessonBySlug } from "@/data/lessons";
import { subjectBySlug } from "@/data/subjects";
import { ExamPlayer } from "@/components/learn/ExamPlayer";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return EXAMS.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const exam = examBySlug(slug);
  return { title: exam?.titleUr ?? "امتحان" };
}

export default async function ExamPage({ params }: Props) {
  const { slug } = await params;
  const exam = examBySlug(slug);
  if (!exam) notFound();

  const lesson = lessonBySlug(exam.lessonSlug);
  const subject = subjectBySlug(exam.subjectSlug);

  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: "ہوم", href: "/" },
          ...(lesson ? [{ label: lesson.titleUr, href: `/read/${lesson.slug}` }] : []),
          { label: exam.titleUr },
        ]}
      />

      <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary">{exam.titleUr}</h1>
        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-base text-ink-muted">
          <span>سوالات: {exam.questions.length}</span>
          <span>وقت: {exam.durationMinutes} منٹ</span>
          {subject && (
            <span>
              علم:{" "}
              <Link href={`/subjects/${subject.slug}`} className="text-primary hover:underline">
                {subject.nameUr}
              </Link>
            </span>
          )}
        </p>
      </header>

      <ExamPlayer exam={exam} />
    </div>
  );
}
