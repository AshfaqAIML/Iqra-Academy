import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/content";
import { lessonBySlug } from "@/data/lessons";
import { BlockEditor } from "@/components/admin/BlockEditor";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "admin.editor" });
  return { title: t("title"), description: t("description") };
}

export default async function EditorPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  const lesson = lessonBySlug("mizan-as-sarf-01")!;

  const [t, tNav, tNavItems] = await Promise.all([
    getTranslations({ locale, namespace: "admin.editor" }),
    getTranslations({ locale, namespace: "admin.nav" }),
    getTranslations({ locale, namespace: "navigation.items" }),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tNavItems("home"), href: "/" },
          { label: tNav("root"), href: "/admin" },
          { label: t("crumb") },
        ]}
      />

      <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary">{t("title")}</h1>
        <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">
          {t("leadA")}
          <Link href={`/read/${lesson.slug}`} className="text-accent hover:underline">
            {t("leadLink")}
          </Link>
          {t("leadSuffix")}
        </p>
      </header>

      <BlockEditor lesson={lesson} />
    </div>
  );
}
