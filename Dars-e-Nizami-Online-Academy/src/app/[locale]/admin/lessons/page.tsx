import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/content";
import { prisma } from "@/server/db";
import { DataTable } from "@/components/ui/DataTable";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LessonCreateForm } from "@/components/admin/LessonCreateForm";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "admin.lessons" });
  return { title: t("title"), description: t("description") };
}

export default async function AdminLessonsPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  const tLessons = await getTranslations({ locale, namespace: "admin.lessons" });

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-24 text-center text-base text-ink-muted">
          {tLessons("loading")}
        </div>
      }
    >
      <AdminLessons locale={locale} />
    </Suspense>
  );
}

async function AdminLessons({ locale }: { locale: AppLocale }) {
  const [t, tCommon, tNav, tNavItems] = await Promise.all([
    getTranslations({ locale, namespace: "admin.lessons" }),
    getTranslations({ locale, namespace: "admin.common" }),
    getTranslations({ locale, namespace: "admin.nav" }),
    getTranslations({ locale, namespace: "navigation.items" }),
  ]);
  const [lessons, books, subjects] = await Promise.all([
    prisma.lesson.findMany({
      where: { deletedAt: null },
      orderBy: { updatedAt: "desc" },
      take: 50,
      select: {
        id: true, titleUr: true, uniqueLessonCode: true, orderIndex: true,
        publicationStatus: true, updatedAt: true,
        book: { select: { titleUr: true } },
        subject: { select: { nameUr: true } },
      },
    }),
    prisma.book.findMany({
      where: { deletedAt: null },
      select: {
        id: true, titleUr: true, titleEn: true, slug: true,
        chapters: { where: { deletedAt: null }, select: { id: true, orderIndex: true, titleUr: true } },
      },
      orderBy: { titleUr: "asc" },
    }),
    prisma.subject.findMany({ where: { deletedAt: null }, select: { id: true, nameUr: true, nameEn: true } }),
  ]);

  const statusLabels: Record<string, string> = {
    DRAFT: tCommon("status.DRAFT"),
    SUBMITTED_FOR_REVIEW: tCommon("status.SUBMITTED_FOR_REVIEW"),
    ACADEMIC_REVIEW: tCommon("status.ACADEMIC_REVIEW"),
    LANGUAGE_REVIEW: tCommon("status.LANGUAGE_REVIEW"),
    APPROVED: tCommon("status.APPROVED"),
    PUBLISHED: tCommon("status.PUBLISHED"),
    RETIRED: tCommon("status.RETIRED"),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tNavItems("home"), href: "/" },
          { label: tNav("root"), href: "/admin" },
          { label: tNav("lessons") },
        ]}
      />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{t("title")}</h1>
        <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">
          {t("lead")}
        </p>
      </header>

      <LessonCreateForm books={books} subjects={subjects} />

      <section className="mt-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          {t("sectionHeading", { count: lessons.length })}
        </h2>
        <DataTable
          caption={t("caption")}
          columns={[
            { key: "title", header: tCommon("lessonLabel") },
            { key: "book", header: tCommon("bookLabel") },
            { key: "order", header: tCommon("orderLabel") },
            { key: "status", header: tCommon("statusLabel") },
            { key: "action", header: tCommon("actionsLabel") },
          ]}
          rows={lessons.map((l) => ({
            title: (
              <>
                <span dir="rtl" lang="ur" className="font-urdu">{l.titleUr}</span>{" "}
                <span className="font-latin text-xs text-ink-muted">({l.uniqueLessonCode})</span>
              </>
            ),
            book: (
              <span dir="rtl" lang="ur" className="font-urdu">
                {l.book.titleUr} · {l.subject.nameUr}
              </span>
            ),
            order: l.orderIndex,
            status: (
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                  l.publicationStatus === "PUBLISHED"
                    ? "bg-success/10 text-success"
                    : l.publicationStatus === "DRAFT"
                      ? "bg-surface-alt text-ink-muted"
                      : "bg-warning/10 text-warning"
                }`}
              >
                {statusLabels[l.publicationStatus] ?? l.publicationStatus}
              </span>
            ),
            action: (
              <Link href={`/admin/lessons/${l.id}`} className="text-primary hover:underline">
                {t("openEditor")}
              </Link>
            ),
          }))}
        />
      </section>
    </div>
  );
}
