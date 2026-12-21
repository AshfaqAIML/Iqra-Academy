import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/content";
import { listProgrammes, listBooks, listSubjects } from "@/server/queries/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Callout } from "@/components/ui/Callout";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const [tNav, tAbout] = await Promise.all([
    getTranslations({ locale, namespace: "navigation" }),
    getTranslations({ locale, namespace: "about" }),
  ]);
  return { title: tNav("items.about"), description: tAbout("description") };
}

export default async function AboutPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);

  const [tNav, tAbout] = await Promise.all([
    getTranslations({ locale, namespace: "navigation" }),
    getTranslations({ locale, namespace: "about" }),
  ]);
  const [programmes, subjects, books] = await Promise.all([
    listProgrammes(),
    listSubjects(),
    listBooks(),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs items={[{ label: tNav("items.home"), href: "/" }, { label: tNav("items.about") }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{tNav("items.about")}</h1>
        <p className="mt-3 text-base leading-9 text-ink-muted">{tAbout("heroLead")}</p>
      </header>

      <section className="mb-10 space-y-4">
        <h2 className="flex items-center gap-3 text-2xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-10" />
          {tAbout("missionTitle")}
        </h2>
        <p className="text-base leading-9 text-ink-muted">{tAbout("missionP1")}</p>
        <p className="text-base leading-9 text-ink-muted">{tAbout("missionP2")}</p>
      </section>

      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-2xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-10" />
          {tAbout("philosophyTitle")}
        </h2>
        <div className="space-y-4">
          {(tAbout.raw("philosophy") as string[]).map((p) => (
            <p key={p.slice(0, 24)} className="text-base leading-9 text-ink-muted">
              {p}
            </p>
          ))}
        </div>
      </section>

      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-2xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-10" />
          {tAbout("structureTitle")}
        </h2>
        <ul className="space-y-2 text-base leading-8 text-ink-muted">
          <li>
            <strong className="text-ink">
              {tAbout("structure.programmesCount", { count: programmes.length })}
            </strong>{" "}
            {tAbout("structure.programmesNote")}
          </li>
          <li>
            <strong className="text-ink">{tAbout("structure.subjectsCount", { count: subjects.length })}</strong>{" "}
            {tAbout("structure.subjectsNote")}
          </li>
          <li>
            <strong className="text-ink">{tAbout("structure.booksCount", { count: books.length })}</strong>{" "}
            {tAbout("structure.booksNote")}
          </li>
          <li>
            <strong className="text-ink">{tAbout("structure.examsLabel")}</strong>{" "}
            {tAbout("structure.examsNote")}
          </li>
        </ul>
        <p className="mt-4">
          <Link href="/curricula" className="inline-flex items-center gap-1.5 font-bold text-accent hover:underline">
            {tAbout("structureLink")}
            <span aria-hidden className="rtl:hidden">→</span>
            <span aria-hidden className="ltr:hidden">←</span>
          </Link>
        </p>
      </section>

      <Callout variant="important" title={tAbout("disclaimerTitle")}>
        {tAbout("disclaimer")}
      </Callout>
    </div>
  );
}
