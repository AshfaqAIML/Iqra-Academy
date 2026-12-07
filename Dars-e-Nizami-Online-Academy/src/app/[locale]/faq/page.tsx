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
  const [tNav, tFaq] = await Promise.all([
    getTranslations({ locale, namespace: "navigation" }),
    getTranslations({ locale, namespace: "faq" }),
  ]);
  return { title: tNav("footer.items.faq"), description: tFaq("description") };
}

export default async function FaqPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);

  const [tNav, tFaq] = await Promise.all([
    getTranslations({ locale, namespace: "navigation" }),
    getTranslations({ locale, namespace: "faq" }),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs items={[{ label: tNav("items.home"), href: "/" }, { label: tNav("footer.items.faq") }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{tNav("footer.items.faq")}</h1>
        <p className="mt-2 text-base leading-8 text-ink-muted">
          {tFaq("leadIntro")}{" "}
          <Link href="/contact" className="font-bold text-accent hover:underline">
            {tFaq("leadLink")}
          </Link>{" "}
          {tFaq("leadTail")}
        </p>
      </header>

      <div className="space-y-3">
        {(tFaq.raw("items") as { q: string; a: string }[]).map((faq, i) => (
          <section
            key={faq.q}
            className="rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card"
          >
            <h2 className="text-base font-bold text-primary">
              <span className="me-2 text-accent">{i + 1}.</span>
              {faq.q}
            </h2>
            <p className="mt-2 text-base leading-8 text-ink-muted">{faq.a}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
