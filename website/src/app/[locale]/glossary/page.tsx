import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { glossaryCategoryCounts, searchGlossary } from "@/server/queries/library";
import { listSubjects } from "@/server/queries/catalog";
import { glossaryQuerySchema, type GlossaryQuery } from "@/lib/validation/library";
import {
  GLOSSARY_CATEGORIES,
  GLOSSARY_CATEGORY_LABELS_EN,
  GLOSSARY_CATEGORY_LABELS_UR,
  type GlossaryCategory,
} from "@/lib/constants/library";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";
import { AutoSubmitSelect } from "@/components/ui/AutoSubmitSelect";
import { PaginationNav } from "@/components/ui/PaginationNav";
import { Link } from "@/i18n/navigation";
import { pickName, type AppLocale } from "@/i18n/content";

/**
 * The terminology glossary (Prompt 10 §4): searchable dictionary of the
 * classical sciences, organised by the eight category constants. RTL-first —
 * the terms themselves are Arabic with Urdu meanings; only this bar and the
 * subject filter are searchParams-driven.
 */
export const instant = false;

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as AppLocale;
  const t = await getTranslations({ locale, namespace: "glossary" });
  return { title: t("pageTitle"), description: t("pageDescription") };
}

function one(v: string | string[] | undefined): string | undefined {
  return typeof v === "string" && v.trim() !== "" ? v.trim() : undefined;
}

function intIn(v: string | undefined, min: number, max: number): number | undefined {
  if (!v) return undefined;
  const n = Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : undefined;
}

/** searchParams → validated GlossaryQuery (bad values degrade honestly). */
function parseQuery(sp: Record<string, string | string[] | undefined>): GlossaryQuery {
  const category = one(sp.category);
  const page = intIn(one(sp.page), 1, 200) ?? 1;
  const parsed = glossaryQuerySchema.safeParse({
    q: one(sp.q),
    category: (GLOSSARY_CATEGORIES as readonly string[]).includes(category ?? "")
      ? (category as GlossaryCategory)
      : undefined,
    subject: one(sp.subject),
    page,
  });
  return parsed.success ? parsed.data : glossaryQuerySchema.parse({ page: 1 });
}

export default async function GlossaryPage({ params, searchParams }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const query = parseQuery(await searchParams);

  const [t, tCommon, tNav, counts, subjects, result] = await Promise.all([
    getTranslations({ locale, namespace: "glossary" }),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "navigation" }),
    glossaryCategoryCounts(),
    listSubjects(),
    searchGlossary(query),
  ]);

  const categoryLabel = (key: string) =>
    locale === "ur"
      ? GLOSSARY_CATEGORY_LABELS_UR[key as GlossaryCategory] ?? key
      : GLOSSARY_CATEGORY_LABELS_EN[key as GlossaryCategory] ?? key;

  // Category bar: only categories that have terms, plus an "all" option.
  const categories = GLOSSARY_CATEGORIES.map((key) => ({
    key,
    label: categoryLabel(key),
    count: counts.find((c) => c.category === key)?.count ?? 0,
  })).filter((c) => c.count > 0);

  /** Category links keep the active search and subject filters. */
  const categoryHref = (category: GlossaryCategory | null) => {
    const sp = new URLSearchParams();
    if (query.q) sp.set("q", query.q);
    if (query.subject) sp.set("subject", query.subject);
    if (category) sp.set("category", category);
    return `/glossary${sp.size > 0 ? `?${sp.toString()}` : ""}`;
  };

  /** Pagination hrefs keep every active filter. */
  const pageHref = (page: number) => {
    const sp = new URLSearchParams();
    if (query.q) sp.set("q", query.q);
    if (query.category) sp.set("category", query.category);
    if (query.subject) sp.set("subject", query.subject);
    sp.set("page", String(page));
    return `/glossary?${sp.toString()}`;
  };

  const totalPages = Math.max(1, Math.ceil(result.total / query.perPage));
  const filtered = query.q || query.category || query.subject;
  const selectInput =
    "w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-sm focus:border-primary focus:outline-none";

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs items={[{ label: tNav("items.home"), href: "/" }, { label: t("breadcrumb") }]} />

      <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary">{t("title")}</h1>
        <p className="font-urdu mt-3 max-w-3xl text-base leading-8 text-ink-muted" dir="rtl" lang="ur">
          {t("lead")}
        </p>
      </header>

      {/* Text search + subject filter — a plain GET form. */}
      <form method="get" className="mb-4 rounded-lg border border-line bg-surface-raised p-4 shadow-card">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1">
            <span className="block text-xs font-bold text-ink-muted">{t("searchLabel")}</span>
            <input
              type="search"
              name="q"
              dir="rtl"
              lang="ur"
              defaultValue={query.q ?? ""}
              placeholder={t("searchPlaceholder")}
              className={`${selectInput} font-urdu`}
            />
          </label>
          <label className="space-y-1">
            <span className="block text-xs font-bold text-ink-muted">{t("subjectLabel")}</span>
            <AutoSubmitSelect
              name="subject"
              defaultValue={query.subject ?? ""}
              className={selectInput}
              options={[
                { value: "", label: t("allSubjects") },
                ...subjects.map((s) => ({ value: s.slug, label: pickName(locale, s) })),
              ]}
            />
          </label>
          <div className="flex items-end gap-2">
            <button
              type="submit"
              className="rounded-md bg-primary px-4 py-2 text-sm font-bold text-on-primary hover:bg-primary-soft"
            >
              {tCommon("search")}
            </button>
            <a href="?" className="rounded-md border border-line px-4 py-2 text-sm hover:border-primary/40">
              {t("reset")}
            </a>
          </div>
        </div>
      </form>

      {/* Category bar — the eight classical-science categories with counts. */}
      <nav aria-label={t("categoryLabel")} className="mb-6 flex flex-wrap gap-2">
        <Link
          href={categoryHref(null)}
          className={`rounded-full px-4 py-1.5 text-sm transition-colors ${
            query.category
              ? "border border-line bg-surface-raised hover:border-primary/40 hover:text-primary"
              : "bg-primary font-bold text-on-primary"
          }`}
        >
          {t("categoryAll")}
        </Link>
        {categories.map((c) => (
          <Link
            key={c.key}
            href={categoryHref(c.key)}
            className={`rounded-full px-4 py-1.5 text-sm transition-colors ${
              query.category === c.key
                ? "bg-primary font-bold text-on-primary"
                : "border border-line bg-surface-raised hover:border-primary/40 hover:text-primary"
            }`}
          >
            {locale === "ur" ? (
              <span className="font-urdu" dir="rtl" lang="ur">
                {c.label} ({c.count})
              </span>
            ) : (
              `${c.label} (${c.count})`
            )}
          </Link>
        ))}
      </nav>

      <section>
        <h2 className="mb-4 flex flex-wrap items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          {t("resultCount", { count: result.total })}
        </h2>

        {result.terms.length === 0 ? (
          filtered ? (
            <EmptyState title={t("emptyTitle")} body={t("emptyBody")} />
          ) : (
            <EmptyState title={t("emptyAllTitle")} body={t("emptyAllBody")} />
          )
        ) : (
          <ul className="space-y-4">
            {result.terms.map((term) => (
              <li key={term.id} className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <p dir="rtl" lang="ar" className="font-arabic text-2xl leading-[2] text-primary">
                    {term.termAr}
                  </p>
                  <span className="rounded-full bg-surface-alt px-2.5 py-0.5 text-xs">
                    <span className="font-urdu" dir="rtl" lang="ur">
                      {categoryLabel(term.category)}
                    </span>
                  </span>
                </div>
                <p className="font-urdu mt-2 text-lg font-bold" dir="rtl" lang="ur">
                  {t("meaningLabel")}: {term.urduMeaning}
                </p>
                {term.urduDefinition && (
                  <p className="font-urdu mt-1 text-base leading-8 text-ink" dir="rtl" lang="ur">
                    {term.urduDefinition}
                  </p>
                )}
                <dl className="mt-3 space-y-1.5 text-sm">
                  {term.englishEquivalent && (
                    <div className="flex flex-wrap items-baseline gap-2">
                      <dt className="text-ink-muted">{t("englishLabel")}:</dt>
                      <dd className="font-latin" dir="ltr" lang="en">
                        {term.englishEquivalent}
                      </dd>
                    </div>
                  )}
                  {term.rootLetters && (
                    <div className="flex flex-wrap items-baseline gap-2">
                      <dt className="font-urdu text-ink-muted" dir="rtl" lang="ur">
                        {t("rootLabel")}:
                      </dt>
                      <dd dir="rtl" lang="ar" className="font-arabic text-base">
                        {term.rootLetters}
                      </dd>
                    </div>
                  )}
                  {term.grammaticalCategory && (
                    <div className="flex flex-wrap items-baseline gap-2">
                      <dt className="text-ink-muted">{t("categoryLabel")}:</dt>
                      <dd>
                        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
                          <span className="font-urdu" dir="rtl" lang="ur">
                            {term.grammaticalCategory}
                          </span>
                        </span>
                      </dd>
                    </div>
                  )}
                </dl>

                {(term.exampleAr || term.exampleUr) && (
                  <div className="mt-4 rounded-md border-s-4 border-accent/50 bg-accent/5 px-4 py-3">
                    <p className="text-xs font-bold text-ink-muted">{t("exampleLabel")}</p>
                    {term.exampleAr && (
                      <p dir="rtl" lang="ar" className="font-arabic mt-1 text-lg leading-[2.1]">
                        {term.exampleAr}
                      </p>
                    )}
                    {term.exampleUr && (
                      <p className="font-urdu mt-1 text-base leading-8 text-ink-muted" dir="rtl" lang="ur">
                        {term.exampleUr}
                      </p>
                    )}
                  </div>
                )}

                <p className="font-urdu mt-3 text-sm text-ink-muted" dir="rtl" lang="ur">
                  {t("sourceLabel")}: {term.sourceUr ?? "—"}
                </p>

                {term.relatedTerms.length > 0 && (
                  <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                    <span className="text-ink-muted">{t("relatedTermsLabel")}:</span>
                    {term.relatedTerms.map((r) => (
                      <Link
                        key={r.id}
                        href={`/glossary?q=${encodeURIComponent(r.termAr)}`}
                        className="rounded-full border border-line bg-surface px-3 py-0.5 hover:border-primary/40 hover:text-primary"
                      >
                        <span dir="rtl" lang="ar" className="font-arabic text-base">
                          {r.termAr}
                        </span>
                      </Link>
                    ))}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}

        <PaginationNav
          current={query.page}
          total={totalPages}
          hrefFor={pageHref}
          pageOfLabel={t("pageOf", { current: query.page, total: totalPages })}
          ariaLabel={tCommon("page", { current: query.page, total: totalPages })}
          nextLabel={t("nextPage")}
          previousLabel={t("previousPage")}
        />
      </section>
    </div>
  );
}
