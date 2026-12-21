import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { prisma } from "@/server/db";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { GlossaryManager } from "@/components/admin/glossary/GlossaryManager";
import type { AppLocale } from "@/i18n/content";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "admin.glossary" });
  return { title: t("title"), description: t("description") };
}

export default async function AdminGlossaryPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  const tGlossary = await getTranslations({ locale, namespace: "admin.glossary" });

  // The prisma read for the subject options is request-time — it renders
  // inside a Suspense boundary (Cache Components), mirroring /admin/questions.
  // The terms themselves load client-side through the audited
  // /api/admin/glossary route.
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-24 text-center text-base text-ink-muted">
          {tGlossary("loading")}
        </div>
      }
    >
      <AdminGlossary locale={locale} />
    </Suspense>
  );
}

async function AdminGlossary({ locale }: { locale: AppLocale }) {
  const [t, tNav, tNavItems] = await Promise.all([
    getTranslations({ locale, namespace: "admin.glossary" }),
    getTranslations({ locale, namespace: "admin.nav" }),
    getTranslations({ locale, namespace: "navigation.items" }),
  ]);

  const subjects = await prisma.subject.findMany({
    where: { deletedAt: null },
    select: { id: true, nameUr: true, nameEn: true },
    orderBy: { nameUr: "asc" },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tNavItems("home"), href: "/" },
          { label: tNav("root"), href: "/admin" },
          { label: tNav("glossary") },
        ]}
      />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{t("title")}</h1>
        <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">{t("lead")}</p>
      </header>

      <GlossaryManager subjects={subjects} />
    </div>
  );
}
