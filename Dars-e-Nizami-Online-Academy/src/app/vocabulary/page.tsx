import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { currentUser } from "@/server/auth/session";
import { lessonOptions, myVocabulary } from "@/server/queries/student";
import { VocabularyNotebook, type VocabRow } from "@/components/student/VocabularyNotebook";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "میرا محفوظ لغت",
  description: "مشکل عربی الفاظ بمعنی، جذر اور قاعدے — آپ کا ذاتی لغت خانہ۔",
};

async function Vocabulary() {
  const user = await currentUser();
  if (!user) redirect("/login");

  const [{ rows }, lessonRows] = await Promise.all([myVocabulary(user.id, 1, 50), lessonOptions()]);
  const lessons = lessonRows.map((l) => ({
    id: l.id,
    titleUr: l.titleUr,
    uniqueLessonCode: l.uniqueLessonCode,
    bookTitleUr: l.book?.titleUr ?? null,
  }));
  const initialRows: VocabRow[] = rows.map((r) => ({
    id: r.id,
    wordAr: r.wordAr,
    meaningUr: r.meaningUr,
    meaningEn: r.meaningEn,
    rootLetters: r.rootLetters,
    grammaticalCategory: r.grammaticalCategory,
    personalNoteUr: r.personalNoteUr,
    sourceLessonId: r.sourceLessonId,
    sourceLessonTitleUr: r.sourceLesson?.titleUr ?? null,
    sourceLessonCode: r.sourceLesson?.uniqueLessonCode ?? null,
  }));

  return <VocabularyNotebook initialRows={initialRows} lessons={lessons} />;
}

export default function VocabularyPage() {
  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs
        items={[{ label: "ہوم", href: "/" }, { label: "میری مطالعہ لائبریری", href: "/study" }, { label: "محفوظ لغت" }]}
      />
      <h1 className="mb-2 text-3xl font-bold text-primary">میرا محفوظ لغت</h1>
      <p className="mb-8 text-sm leading-7 text-ink-muted">
        مطالعے میں آنے والے مشکل عربی الفاظ یہاں جمع کیجیے — اردو معنی، انگریزی معنی، جذر، قاعدی قسم، مآخذ سبق
        اور ذاتی نوٹ کے ساتھ۔
      </p>
      <Suspense fallback={<p className="py-16 text-center text-base text-ink-muted">…لوڈ ہو رہا ہے</p>}>
        <Vocabulary />
      </Suspense>
    </div>
  );
}
