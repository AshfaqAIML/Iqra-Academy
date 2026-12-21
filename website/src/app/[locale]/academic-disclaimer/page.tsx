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
  return { title: tNav("footer.items.academicDisclaimer"), description: tLegal("disclaimer.description") };
}

export default async function AcademicDisclaimerPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);

  const [tNav, tLegal, tAbout] = await Promise.all([
    getTranslations({ locale, namespace: "navigation" }),
    getTranslations({ locale, namespace: "legal" }),
    getTranslations({ locale, namespace: "about" }),
  ]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Breadcrumbs
        items={[{ label: tNav("items.home"), href: "/" }, { label: tNav("footer.items.academicDisclaimer") }]}
      />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{tNav("footer.items.academicDisclaimer")}</h1>
        <p className="mt-3 rounded-lg border border-warning/40 bg-warning/5 px-5 py-4 text-base leading-8">
          {tAbout("disclaimer")}
        </p>
      </header>

      <div className="space-y-6 text-base leading-9 text-ink-muted">
        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">{tLegal("disclaimer.sections.nature.title")}</h2>
          <p>{tLegal("disclaimer.sections.nature.body")}</p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">
            {tLegal("disclaimer.sections.scholarship.title")}
          </h2>
          <p>{tLegal("disclaimer.sections.scholarship.body")}</p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">
            {tLegal("disclaimer.sections.verification.title")}
          </h2>
          <p>{tLegal("disclaimer.sections.verification.body")}</p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">{tLegal("disclaimer.sections.complete.title")}</h2>
          <p>{tLegal("disclaimer.sections.complete.body")}</p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-bold text-primary">
            {tLegal("disclaimer.sections.questions.title")}
          </h2>
          <p>
            {tLegal("disclaimer.sections.questions.bodyLead")}{" "}
            <Link href="/contact" className="font-bold text-accent hover:underline">
              {tLegal("disclaimer.sections.questions.linkLabel")}
            </Link>{" "}
            {tLegal("disclaimer.sections.questions.bodyTail")}
          </p>
        </section>
      </div>
    </div>
  );
}
