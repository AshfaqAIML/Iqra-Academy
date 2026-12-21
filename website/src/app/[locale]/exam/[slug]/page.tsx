import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { prisma } from "@/server/db";
import { ExamPlayer } from "@/components/learn/ExamPlayer";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import type { AppLocale } from "@/i18n/content";

// Exam lookup is per-request (ACTIVE status + slug resolution change at
// runtime) — a blocking dynamic route, never prerendered.
export const instant = false;

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as AppLocale;
  const t = await getTranslations({ locale, namespace: "exams" });
  const exam = await prisma.examination.findFirst({
    where: { OR: [{ id: slug }, { slug }], status: "ACTIVE" },
    select: { titleUr: true },
  });
  return { title: exam?.titleUr ?? t("fallbackTitle") };
}

/** Student examination page — the real attempt flow is client-driven
 *  (ExamPlayer talks to /api/exams/[idOrSlug]); the server only resolves the
 *  ACTIVE exam (by id or slug) so inactive/unknown exams 404, and the proxy
 *  gates the route for signed-in students (guests → login with ?next=). */
export default async function ExamPage({ params }: Props) {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);

  const exam = await prisma.examination.findFirst({
    where: { OR: [{ id: slug }, { slug }], status: "ACTIVE" },
    select: { id: true, slug: true, titleUr: true },
  });
  if (!exam) notFound();

  const [t, tNav] = await Promise.all([
    getTranslations({ locale, namespace: "exams" }),
    getTranslations({ locale, namespace: "navigation" }),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tNav("items.home"), href: "/" },
          { label: t("list.title"), href: "/study/exams" },
          { label: exam.titleUr },
        ]}
      />

      <header className="mb-6">
        <h1 className="text-3xl font-bold leading-[1.9] text-primary font-urdu" dir="rtl" lang="ur">
          {exam.titleUr}
        </h1>
      </header>

      <ExamPlayer examKey={exam.slug ?? exam.id} />
    </div>
  );
}
