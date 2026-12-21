import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { prisma } from "@/server/db";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { VideoManager } from "@/components/admin/videos/VideoManager";
import type { AppLocale } from "@/i18n/content";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "admin.videos" });
  return { title: t("title"), description: t("description") };
}

export default async function AdminVideosPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  const tVideos = await getTranslations({ locale, namespace: "admin.videos" });

  // The prisma reads for the link-select options are request-time — they
  // render inside a Suspense boundary (Cache Components), mirroring
  // /admin/questions. The video/playlist rows themselves load client-side
  // through the audited /api/admin/videos* routes.
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-24 text-center text-base text-ink-muted">
          {tVideos("loading")}
        </div>
      }
    >
      <AdminVideos locale={locale} />
    </Suspense>
  );
}

async function AdminVideos({ locale }: { locale: AppLocale }) {
  const [t, tNav, tNavItems] = await Promise.all([
    getTranslations({ locale, namespace: "admin.videos" }),
    getTranslations({ locale, namespace: "admin.nav" }),
    getTranslations({ locale, namespace: "navigation.items" }),
  ]);

  // Link-select option lists (the admin API contract is not modified here):
  // subjects, and books with their chapters + lessons so the client form can
  // filter chapters by the selected book and lessons by chapter.
  const [subjects, books] = await Promise.all([
    prisma.subject.findMany({
      where: { deletedAt: null },
      select: { id: true, nameUr: true, nameEn: true },
      orderBy: { nameUr: "asc" },
    }),
    prisma.book.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        titleUr: true,
        titleEn: true,
        chapters: {
          where: { deletedAt: null },
          select: { id: true, orderIndex: true, titleUr: true },
          orderBy: { orderIndex: "asc" },
        },
        lessons: {
          where: { deletedAt: null },
          select: { id: true, titleUr: true, chapterId: true },
          orderBy: { orderIndex: "asc" },
        },
      },
      orderBy: { titleUr: "asc" },
    }),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tNavItems("home"), href: "/" },
          { label: tNav("root"), href: "/admin" },
          { label: tNav("videos") },
        ]}
      />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{t("title")}</h1>
        <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">{t("lead")}</p>
      </header>

      <VideoManager subjects={subjects} books={books} />
    </div>
  );
}
