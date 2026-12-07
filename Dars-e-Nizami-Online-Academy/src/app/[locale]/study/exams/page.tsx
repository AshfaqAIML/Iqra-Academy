import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ExamsPanel } from "@/components/student/ExamsPanel";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import type { AppLocale } from "@/i18n/content";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "exams" });
  return { title: t("list.title"), description: t("meta.description") };
}

/** Student examination list — client panel (session-bound GET /api/exams). */
export default async function ExamsPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  const [t, tCommon] = await Promise.all([
    getTranslations({ locale, namespace: "exams" }),
    getTranslations({ locale, namespace: "common" }),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tCommon("home"), href: "/" },
          { label: t("list.title") },
        ]}
      />
      <h1 className="mb-2 text-3xl font-bold text-primary">{t("list.title")}</h1>
      <p className="mb-8 text-sm leading-7 text-ink-muted">{t("list.lead")}</p>
      <ExamsPanel />
    </div>
  );
}
