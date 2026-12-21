import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { pickName, pickTitle, type AppLocale } from "@/i18n/content";
import { listBooks, listSubjects } from "@/server/queries/catalog";
import { prisma } from "@/server/db";
import { BookForms } from "@/components/admin/BookForms";
import { DataTable } from "@/components/ui/DataTable";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

interface PageProps {
  params: Promise<{ locale: string }>;
}

/** Script-aware span: Urdu names keep their own direction and font. */
function Picked({ text, className = "" }: { text: string | null; className?: string }) {
  if (text == null) return null;
  const urdu = /[؀-ۿ]/.test(text);
  return (
    <span
      dir={urdu ? "rtl" : undefined}
      lang={urdu ? "ur" : undefined}
      className={`${urdu ? "font-urdu " : ""}${className}`}
    >
      {text}
    </span>
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "admin.library" });
  return { title: t("title"), description: t("description") };
}

export default async function AdminLibraryPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  const tLibrary = await getTranslations({ locale, namespace: "admin.library" });

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-24 text-center text-base text-ink-muted">
          {tLibrary("loading")}
        </div>
      }
    >
      <AdminLibrary locale={locale} />
    </Suspense>
  );
}

async function AdminLibrary({ locale }: { locale: AppLocale }) {
  const [t, tCommon, tLang, tNav, tNavItems] = await Promise.all([
    getTranslations({ locale, namespace: "admin.library" }),
    getTranslations({ locale, namespace: "admin.common" }),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "admin.nav" }),
    getTranslations({ locale, namespace: "navigation.items" }),
  ]);
  // listBooks/listSubjects are cached; the authors/editions reads are
  // request-time (this page renders behind a Suspense boundary).
  const [books, subjects, authors, editions] = await Promise.all([
    listBooks(),
    listSubjects(),
    prisma.author.findMany({
      select: { id: true, nameUr: true, nameEn: true },
      orderBy: { nameUr: "asc" },
    }),
    prisma.bookEdition.findMany({
      select: {
        id: true,
        editionLabel: true,
        volumeCount: true,
        licenseStatus: true,
        book: { select: { titleUr: true, titleEn: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  const copyrightLabels: Record<string, string> = {
    PUBLIC_DOMAIN: tCommon("copyright.PUBLIC_DOMAIN"),
    LICENSED: tCommon("copyright.LICENSED"),
    RESEARCHING: tCommon("copyright.RESEARCHING"),
  };
  const languageLabels: Record<string, string> = {
    ARABIC: tLang("languages.ARABIC"),
    PERSIAN: tLang("languages.PERSIAN"),
    URDU: tLang("languages.URDU"),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tNavItems("home"), href: "/" },
          { label: tNav("root"), href: "/admin" },
          { label: tNav("library") },
        ]}
      />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{t("title")}</h1>
        <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">
          {t("lead")}
        </p>
      </header>

      <BookForms
        authors={authors}
        subjects={subjects.map((s) => ({ id: s.id, nameUr: s.nameUr, nameEn: s.nameEn }))}
        books={books.map((b) => ({ id: b.id, titleUr: b.titleUr, titleEn: b.titleEn }))}
      />

      <section className="mt-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          {t("booksHeading", { count: books.length })}
        </h2>
        <div className="overflow-x-auto rounded-lg border border-line bg-surface-raised shadow-card">
          <table className="w-full min-w-[52rem] text-sm">
            <caption className="sr-only">{t("booksCaption")}</caption>
            <thead className="bg-surface-alt">
              <tr>
                <th scope="col" className="px-4 py-3 text-start font-bold">{tCommon("bookLabel")}</th>
                <th scope="col" className="px-4 py-3 text-start font-bold">{t("columns.author")}</th>
                <th scope="col" className="px-4 py-3 text-start font-bold">{tCommon("subjectLabel")}</th>
                <th scope="col" className="px-4 py-3 text-start font-bold">{t("columns.language")}</th>
                <th scope="col" className="px-4 py-3 text-start font-bold">{t("columns.copyright")}</th>
                <th scope="col" className="px-4 py-3 text-start font-bold">{t("columns.chapters")}</th>
                <th scope="col" className="px-4 py-3 text-start font-bold">{t("columns.verification")}</th>
              </tr>
            </thead>
            <tbody>
              {books.map((b) => (
                <tr key={b.id} className="border-t border-line/80">
                  <td className="px-4 py-2.5">
                    <Link href={`/library/${b.slug}`} className="font-bold text-primary hover:underline">
                      <Picked text={pickTitle(locale, b)} />
                    </Link>
                    <span dir="rtl" lang="ar" className="mt-0.5 block font-arabic text-xs text-ink-muted">
                      {b.titleAr}
                    </span>
                  </td>
                  <td className="px-4 py-2.5"><Picked text={pickName(locale, b.author)} /></td>
                  <td className="px-4 py-2.5"><Picked text={pickName(locale, b.subject)} /></td>
                  <td className="px-4 py-2.5">
                    {languageLabels[b.originalLanguage] ?? b.originalLanguage}
                  </td>
                  <td className="px-4 py-2.5">
                    {copyrightLabels[b.copyrightStatus] ?? b.copyrightStatus}
                  </td>
                  <td className="px-4 py-2.5 tabular-nums">{b._count.chapters}</td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        b.verificationStatus === "VERIFIED" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"
                      }`}
                    >
                      {b.verificationStatus === "VERIFIED"
                        ? tCommon("verification.VERIFIED")
                        : tCommon("verification.RESEARCHING")}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          {t("editionsHeading", { count: editions.length })}
        </h2>
        <DataTable
          columns={[
            { key: "book", header: tCommon("bookLabel") },
            { key: "label", header: t("columns.edition") },
            { key: "volumes", header: t("columns.volumes") },
            { key: "license", header: tCommon("licenseLabel") },
          ]}
          rows={editions.map((e) => ({
            book: <Picked text={pickTitle(locale, e.book)} />,
            label: e.editionLabel,
            volumes: e.volumeCount,
            license: copyrightLabels[e.licenseStatus] ?? e.licenseStatus,
          }))}
        />
      </section>
    </div>
  );
}
