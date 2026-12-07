import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { pickName, type AppLocale } from "@/i18n/content";
import { searchDocs } from "@/data";
import { SearchBar } from "@/components/ui/SearchBar";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string }>;
}

/** Arabic-script detection: Urdu/Arabic content keeps its own font and dir (§5). */
const ARABIC_SCRIPT = /[؀-ۿ]/;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const [tCommon, tSearch] = await Promise.all([
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "search" }),
  ]);
  return { title: tCommon("search"), description: tSearch("description") };
}

async function SearchResultsSection({
  searchParams,
  locale,
}: {
  searchParams: Promise<{ q?: string }>;
  locale: AppLocale;
}) {
  const [{ q }, t] = await Promise.all([
    searchParams,
    getTranslations({ locale, namespace: "search" }),
  ]);
  const query = (q ?? "").trim();
  const results = query ? searchDocs(query) : [];
  const grouped = ["lesson", "book", "subject", "programme"] as const;

  return (
    <>
      <SearchBar defaultValue={query} size="lg" className="mb-8" />

      {query && (
        <p className="mb-5 text-base text-ink-muted">
          {t("resultCount", { count: results.length, query })}
        </p>
      )}

      {!query ? (
        <EmptyState title={t("startTitle")} body={t("startBody")} />
      ) : results.length === 0 ? (
        <EmptyState title={t("noneTitle")} body={t("noneBody")} />
      ) : (
        <div className="space-y-8">
          {grouped.map((type) => {
            const items = results.filter((r) => r.type === type);
            if (items.length === 0) return null;
            return (
              <section key={type}>
                <h2 className="mb-3 flex items-center gap-3 text-lg font-bold text-primary">
                  <span aria-hidden className="gold-rule inline-block w-8" />
                  {t(`types.${type}`)} ({items.length})
                </h2>
                <ul className="space-y-3">
                  {items.map((r) => {
                    // DB titles are CONTENT (§5): lesson/book titles stay Urdu;
                    // subject/programme names follow the recorded English name
                    // via the same pick as elsewhere (§4).
                    const useRecordedName = r.type === "programme" || r.type === "subject";
                    const primary = useRecordedName
                      ? pickName(locale, { nameUr: r.titleUr, nameEn: r.titleAlt })
                      : r.titleUr;
                    const secondary =
                      r.type === "book"
                        ? r.titleAlt
                        : primary === r.titleUr
                          ? (r.titleAlt ?? r.titleUr)
                          : r.titleUr;
                    const primaryIsUrdu = ARABIC_SCRIPT.test(primary);
                    const secondaryIsUrdu = secondary != null && ARABIC_SCRIPT.test(secondary);
                    return (
                      <li key={r.href}>
                        <Link
                          href={r.href}
                          className="block rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card hover:border-primary/40"
                        >
                          <p
                            dir={primaryIsUrdu ? "rtl" : undefined}
                            lang={primaryIsUrdu ? "ur" : undefined}
                            className={`text-base font-bold text-primary ${primaryIsUrdu ? "font-urdu" : "font-latin"}`}
                          >
                            {primary}
                          </p>
                          {secondary && (
                            <p
                              dir={r.type === "book" ? "rtl" : secondaryIsUrdu ? "rtl" : undefined}
                              lang={r.type === "book" ? "ar" : secondaryIsUrdu ? "ur" : undefined}
                              className={`mt-0.5 text-sm text-ink-muted ${
                                r.type === "book"
                                  ? "font-arabic text-base"
                                  : secondaryIsUrdu
                                    ? "font-urdu"
                                    : "font-latin"
                              }`}
                            >
                              {secondary}
                            </p>
                          )}
                          <p className="font-urdu mt-1 line-clamp-2 text-sm leading-7 text-ink-muted" dir="rtl" lang="ur">
                            {r.excerptUr}
                          </p>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}

export default async function SearchPage({ params, searchParams }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);

  const [tNav, tCommon, tSearch] = await Promise.all([
    getTranslations({ locale, namespace: "navigation" }),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "search" }),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs items={[{ label: tNav("items.home"), href: "/" }, { label: tCommon("search") }]} />

      <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary">{tCommon("search")}</h1>
        <p className="mt-2 text-base text-ink-muted">{tSearch("lead")}</p>
      </header>

      <Suspense
        fallback={
          <p className="rounded-lg border border-dashed border-line px-5 py-8 text-center text-base text-ink-muted">
            {tSearch("loading")}
          </p>
        }
      >
        <SearchResultsSection searchParams={searchParams} locale={locale} />
      </Suspense>
    </div>
  );
}
