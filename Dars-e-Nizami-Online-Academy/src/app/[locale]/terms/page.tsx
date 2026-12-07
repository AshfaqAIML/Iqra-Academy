import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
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
  return { title: tNav("footer.items.terms"), description: tLegal("terms.description") };
}

export default async function TermsPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);

  const [tNav, tLegal] = await Promise.all([
    getTranslations({ locale, namespace: "navigation" }),
    getTranslations({ locale, namespace: "legal" }),
  ]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Breadcrumbs items={[{ label: tNav("items.home"), href: "/" }, { label: tNav("footer.items.terms") }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{tNav("footer.items.terms")}</h1>
        <p className="mt-2 text-sm text-ink-muted">{tLegal("terms.intro")}</p>
      </header>

      <div className="space-y-6 text-base leading-9 text-ink-muted">
        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">{tLegal("terms.sections.account.title")}</h2>
          <p>{tLegal("terms.sections.account.body")}</p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">{tLegal("terms.sections.content.title")}</h2>
          <p>{tLegal("terms.sections.content.body")}</p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">{tLegal("terms.sections.conduct.title")}</h2>
          <p>{tLegal("terms.sections.conduct.body")}</p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">
            {tLegal("terms.sections.curriculumAdmin.title")}
          </h2>
          <p>{tLegal("terms.sections.curriculumAdmin.body")}</p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">{tLegal("terms.sections.tradition.title")}</h2>
          <p>
            {tLegal("terms.sections.tradition.bodyLead")}{" "}
            <Link href="/academic-disclaimer" className="font-bold text-accent hover:underline">
              {tLegal("terms.sections.tradition.linkLabel")}
            </Link>{" "}
            {tLegal("terms.sections.tradition.bodyTail")}
          </p>
        </section>
      </div>
    </div>
  );
}
