import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { listBooks, listSubjects } from "@/server/queries/catalog";
import { LibraryBrowser } from "@/components/learn/LibraryBrowser";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { type AppLocale } from "@/i18n/content";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as AppLocale;
  const t = await getTranslations({ locale, namespace: "library" });
  return { title: t("pageTitle"), description: t("pageDescription") };
}

export default async function LibraryPage({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);

  const [t, tNav, books, subjects] = await Promise.all([
    getTranslations({ locale, namespace: "library" }),
    getTranslations({ locale, namespace: "navigation" }),
    listBooks(),
    listSubjects(),
  ]);

  // DB rows → browser books: interface labels localised downstream, the
  // scholarly fields (titles, description, level/era labels) stay in their
  // recorded original language (§4 — never fabricated).
  const browserBooks = books.map((b) => ({
    slug: b.slug,
    titleAr: b.titleAr,
    titleUr: b.titleUr,
    titleEn: b.titleEn,
    authorNameUr: b.author.nameUr,
    authorNameEn: b.author.nameEn,
    descriptionUr: b.descriptionUr,
    originalLanguage: b.originalLanguage,
    levelLabel: b.academicImportanceUr ?? null,
    eraLabel: b.historicalPeriodUr ?? null,
    verified: b.verificationStatus === "VERIFIED",
    subjectSlug: b.subject.slug,
    subjectNameUr: b.subject.nameUr,
    subjectGroupKey: b.subject.groupKey,
    searchText: b.searchTextNormalized ?? "",
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: tNav("items.home"), href: "/" }, { label: tNav("items.library") }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{t("title")}</h1>
        <p className="mt-3 max-w-3xl text-base leading-8 text-ink-muted">{t("lead")}</p>
      </header>

      <LibraryBrowser
        books={browserBooks}
        subjects={subjects.map((s) => ({ slug: s.slug, nameUr: s.nameUr, nameEn: s.nameEn }))}
      />
    </div>
  );
}
