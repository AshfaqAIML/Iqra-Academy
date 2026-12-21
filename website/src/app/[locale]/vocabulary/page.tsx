import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { currentUser } from "@/server/auth/session";
import { lessonOptions, myVocabulary } from "@/server/queries/student";
import { VocabularyNotebook, type VocabRow } from "@/components/student/VocabularyNotebook";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import type { AppLocale } from "@/i18n/content";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "vocabulary" });
  return { title: t("title"), description: t("metaDescription") };
}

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

export default async function VocabularyPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  const [t, tStudy, tCommon] = await Promise.all([
    getTranslations({ locale, namespace: "vocabulary" }),
    getTranslations({ locale, namespace: "study" }),
    getTranslations({ locale, namespace: "common" }),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tCommon("home"), href: "/" },
          { label: tStudy("title"), href: "/study" },
          { label: t("title") },
        ]}
      />
      <h1 className="mb-2 text-3xl font-bold text-primary">{t("title")}</h1>
      <p className="mb-8 text-sm leading-7 text-ink-muted">{t("lead")}</p>
      <Suspense fallback={<p className="py-16 text-center text-base text-ink-muted">{tCommon("loading")}</p>}>
        <Vocabulary />
      </Suspense>
    </div>
  );
}
