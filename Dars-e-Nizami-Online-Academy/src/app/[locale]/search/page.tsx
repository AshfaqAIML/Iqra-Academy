import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { globalSearch } from "@/server/services/search";
import { libraryFacets } from "@/server/queries/library";
import { SEARCH_TYPES, searchQuerySchema, type SearchQuery } from "@/lib/validation/library";
import { SearchBar } from "@/components/ui/SearchBar";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";
import { AutoSubmitSelect } from "@/components/ui/AutoSubmitSelect";
import { PaginationNav } from "@/components/ui/PaginationNav";
import { Link } from "@/i18n/navigation";
import { type AppLocale } from "@/i18n/content";

/**
 * The global search engine (Prompt 10 §5): nine resource types, searched
 * server-side through the globalSearch service. The query and the filters
 * (type, programme, year, subject) live in the URL; every result links to
 * the real resource — no demo data.
 */
export const instant = false;

/** The nine searchable resource types, in the order they are presented. */
const RESULT_TYPES = SEARCH_TYPES;

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const [tCommon, tSearch] = await Promise.all([
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "search" }),
  ]);
  return { title: tCommon("search"), description: tSearch("description") };
}

/** Arabic-script detection: Urdu/Arabic content keeps its own font and dir (§5). */
const ARABIC_SCRIPT = /[؀-ۿ]/;

function one(v: string | string[] | undefined): string | undefined {
  return typeof v === "string" && v.trim() !== "" ? v.trim() : undefined;
}

function intIn(v: string | undefined, min: number, max: number): number | undefined {
  if (!v) return undefined;
  const n = Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : undefined;
}

/** searchParams → validated SearchQuery (bad values degrade honestly). */
function parseQuery(sp: Record<string, string | string[] | undefined>): { q: string } & Partial<SearchQuery> {
  const type = one(sp.type);
  const q = one(sp.q) ?? "";
  const raw = {
    type: (RESULT_TYPES as readonly string[]).includes(type ?? "") ? type : undefined,
    programme: one(sp.programme),
    year: intIn(one(sp.year), 1, 15),
    subject: one(sp.subject),
    book: one(sp.book),
    page: intIn(one(sp.page), 1, 20) ?? 1,
  };
  if (!q) return { q: "" };
  const parsed = searchQuerySchema.safeParse({ q, ...raw });
  return parsed.success ? parsed.data : { q, page: 1 };
}

const PER_TYPE = 8; // mirrors the service's per-type page size

export default async function SearchPage({ params, searchParams }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  const query = parseQuery(await searchParams);

  const [tNav, tCommon, tSearch, facets] = await Promise.all([
    getTranslations({ locale, namespace: "navigation" }),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "search" }),
    libraryFacets(),
  ]);

  const results = query.q ? await globalSearch(query as SearchQuery) : null;
  const typeLabels = Object.fromEntries(
    RESULT_TYPES.map((type) => [type, tSearch(`types.${type}`)]),
  ) as Record<string, string>;
  const total = results?.total ?? 0;
  const maxGroupTotal = results ? Math.max(0, ...results.groups.map((g) => g.total)) : 0;
  const totalPages = Math.max(1, Math.ceil(maxGroupTotal / PER_TYPE));

  const selectInput =
    "w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-sm focus:border-primary focus:outline-none";

  /** Pagination hrefs keep the query and every active filter. */
  const pageHref = (page: number) => {
    const sp = new URLSearchParams();
    if (query.q) sp.set("q", query.q);
    if (query.type) sp.set("type", query.type);
    if (query.programme) sp.set("programme", query.programme);
    if (query.year) sp.set("year", String(query.year));
    if (query.subject) sp.set("subject", query.subject);
    if (query.book) sp.set("book", query.book);
    sp.set("page", String(page));
    return `/search?${sp.toString()}`;
  };

  // Academic-year options: the selected programme's duration, else 1..8.
  const selectedProgramme = facets.programmes.find((p) => p.slug === query.programme);
  const yearMax = selectedProgramme?.durationYears ?? 8;
  const yearOptions = Array.from({ length: yearMax }, (_, i) => i + 1);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs items={[{ label: tNav("items.home"), href: "/" }, { label: tCommon("search") }]} />

      <header className="mb-6">
        <h1 className="text-3xl font-bold text-primary">{tCommon("search")}</h1>
        <p className="mt-2 text-base text-ink-muted">{tSearch("lead")}</p>
      </header>

      <SearchBar defaultValue={query.q} size="lg" className="mb-6" />

      {query.q && (
        <form method="get" className="mb-8 rounded-lg border border-line bg-surface-raised p-4 shadow-card">
          <p className="text-sm font-bold">{tSearch("filters.title")}</p>
          {/* the current query is preserved when a filter is submitted */}
          <input type="hidden" name="q" value={query.q} />
          {query.book && <input type="hidden" name="book" value={query.book} />}
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <label className="space-y-1">
              <span className="block text-xs font-bold text-ink-muted">{tSearch("filters.type")}</span>
              <AutoSubmitSelect
                name="type"
                defaultValue={query.type ?? ""}
                className={selectInput}
                options={[
                  { value: "", label: `${tSearch("filters.all")} — ${tSearch("filters.type")}` },
                  ...RESULT_TYPES.map((type) => ({ value: type, label: tSearch(`types.${type}`) })),
                ]}
              />
            </label>
            <label className="space-y-1">
              <span className="block text-xs font-bold text-ink-muted">{tSearch("filters.programme")}</span>
              <AutoSubmitSelect
                name="programme"
                defaultValue={query.programme ?? ""}
                className={selectInput}
                options={[
                  { value: "", label: `${tSearch("filters.all")} — ${tSearch("filters.programme")}` },
                  ...facets.programmes.map((p) => ({
                    value: p.slug,
                    label: locale === "en" ? (p.titleEn ?? p.titleUr) : p.titleUr,
                  })),
                ]}
              />
            </label>
            <label className="space-y-1">
              <span className="block text-xs font-bold text-ink-muted">{tSearch("filters.year")}</span>
              <AutoSubmitSelect
                name="year"
                defaultValue={query.year ? String(query.year) : ""}
                className={selectInput}
                options={[
                  { value: "", label: `${tSearch("filters.all")} — ${tSearch("filters.year")}` },
                  ...yearOptions.map((n) => ({ value: String(n), label: tCommon("yearLabel", { number: n }) })),
                ]}
              />
            </label>
            <label className="space-y-1">
              <span className="block text-xs font-bold text-ink-muted">{tSearch("filters.subject")}</span>
              <AutoSubmitSelect
                name="subject"
                defaultValue={query.subject ?? ""}
                className={selectInput}
                options={[
                  { value: "", label: `${tSearch("filters.all")} — ${tSearch("filters.subject")}` },
                  ...facets.subjects.map((s) => ({
                    value: s.slug,
                    label: locale === "en" ? (s.nameEn ?? s.nameUr) : s.nameUr,
                  })),
                ]}
              />
            </label>
            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="rounded-md bg-primary px-4 py-2 text-sm font-bold text-on-primary hover:bg-primary-soft"
              >
                {tSearch("filters.apply")}
              </button>
              <a
                href={`/search?q=${encodeURIComponent(query.q)}`}
                className="rounded-md border border-line px-4 py-2 text-sm hover:border-primary/40"
              >
                {tSearch("filters.reset")}
              </a>
            </div>
          </div>
        </form>
      )}

      {!query.q ? (
        <EmptyState title={tSearch("startTitle")} body={tSearch("startBody")} />
      ) : results && total === 0 ? (
        <EmptyState title={tSearch("noneTitle")} body={tSearch("noneBody")} />
      ) : (
        results && (
          <div className="space-y-8">
            <p className="text-base text-ink-muted">{tSearch("resultCount", { count: total, query: query.q })}</p>
            {results.groups
              .filter((g) => g.items.length > 0)
              .map((group) => (
                <section key={group.type}>
                  <h2 className="mb-3 flex flex-wrap items-center gap-3 text-lg font-bold text-primary">
                    <span aria-hidden className="gold-rule inline-block w-8" />
                    {typeLabels[group.type] ?? group.type} ({group.total})
                  </h2>
                  <ul className="space-y-3">
                    {group.items.map((r) => {
                      // DB titles are CONTENT (§5): they keep their recorded
                      // language; the script decides font and direction.
                      const primaryIsUrdu = ARABIC_SCRIPT.test(r.titleUr);
                      const secondaryIsUrdu = r.subtitleUr != null && ARABIC_SCRIPT.test(r.subtitleUr);
                      return (
                        <li key={`${r.type}-${r.id}`}>
                          <Link
                            href={r.href}
                            className="block rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card hover:border-primary/40"
                          >
                            <p
                              dir={primaryIsUrdu ? "rtl" : undefined}
                              lang={primaryIsUrdu ? "ur" : undefined}
                              className={`text-base font-bold text-primary ${primaryIsUrdu ? "font-urdu" : "font-latin"}`}
                            >
                              {r.titleUr}
                            </p>
                            {r.subtitleUr && (
                              <p
                                dir={secondaryIsUrdu ? "rtl" : undefined}
                                lang={secondaryIsUrdu ? "ur" : undefined}
                                className={`mt-0.5 text-sm text-ink-muted ${secondaryIsUrdu ? "font-urdu" : "font-latin"}`}
                              >
                                {r.subtitleUr}
                              </p>
                            )}
                            {r.excerptUr && (
                              <p
                                dir="rtl"
                                lang="ar"
                                className="font-arabic mt-1 line-clamp-2 text-base leading-8 text-ink-muted"
                              >
                                {r.excerptUr}
                              </p>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            <PaginationNav
              current={query.page ?? 1}
              total={totalPages}
              hrefFor={pageHref}
              pageOfLabel={tSearch("pageOf", { current: query.page ?? 1, total: totalPages })}
              ariaLabel={tCommon("page", { current: query.page ?? 1, total: totalPages })}
              nextLabel={tSearch("nextPage")}
              previousLabel={tSearch("previousPage")}
            />
          </div>
        )
      )}
    </div>
  );
}
