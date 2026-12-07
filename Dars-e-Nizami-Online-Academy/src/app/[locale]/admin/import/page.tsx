import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { AppLocale } from "@/i18n/content";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ImportPanel } from "@/components/admin/ImportPanel";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "admin.import" });
  return { title: t("title"), description: t("description") };
}

export default async function AdminImportPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);

  const [t, tNav, tNavItems] = await Promise.all([
    getTranslations({ locale, namespace: "admin.import" }),
    getTranslations({ locale, namespace: "admin.nav" }),
    getTranslations({ locale, namespace: "navigation.items" }),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tNavItems("home"), href: "/" },
          { label: tNav("root"), href: "/admin" },
          { label: tNav("import") },
        ]}
      />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{t("title")}</h1>
        <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">
          {t("lead")}
        </p>
      </header>

      <ImportPanel />
    </div>
  );
}
