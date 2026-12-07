import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { AppLocale } from "@/i18n/content";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const [tNav, tLegal] = await Promise.all([
    getTranslations({ locale, namespace: "navigation" }),
    getTranslations({ locale, namespace: "legal" }),
  ]);
  return { title: tNav("footer.items.privacy"), description: tLegal("privacy.description") };
}

export default async function PrivacyPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);

  const [tNav, tLegal] = await Promise.all([
    getTranslations({ locale, namespace: "navigation" }),
    getTranslations({ locale, namespace: "legal" }),
  ]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Breadcrumbs items={[{ label: tNav("items.home"), href: "/" }, { label: tNav("footer.items.privacy") }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{tNav("footer.items.privacy")}</h1>
        <p className="mt-2 text-sm text-ink-muted">{tLegal("privacy.lastUpdated")}</p>
      </header>

      <div className="space-y-6 text-base leading-9 text-ink-muted">
        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">
            {tLegal("privacy.sections.dataStored.title")}
          </h2>
          <p>{tLegal("privacy.sections.dataStored.body")}</p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">
            {tLegal("privacy.sections.studentPrivacy.title")}
          </h2>
          <p>{tLegal("privacy.sections.studentPrivacy.body")}</p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">{tLegal("privacy.sections.sessions.title")}</h2>
          <p>{tLegal("privacy.sections.sessions.body")}</p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">
            {tLegal("privacy.sections.contactMessages.title")}
          </h2>
          <p>{tLegal("privacy.sections.contactMessages.body")}</p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">
            {tLegal("privacy.sections.noTransfer.title")}
          </h2>
          <p>{tLegal("privacy.sections.noTransfer.body")}</p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">
            {tLegal("privacy.sections.dataControl.title")}
          </h2>
          <p>{tLegal("privacy.sections.dataControl.body")}</p>
        </section>
      </div>
    </div>
  );
}
