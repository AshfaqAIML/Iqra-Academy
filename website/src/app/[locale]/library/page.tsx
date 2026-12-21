import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { libraryFacets, listLibraryBooks, listLibraryBooksCached } from "@/server/queries/library";
import { libraryQuerySchema, type LibraryQuery } from "@/lib/validation/library";
import { COPYRIGHT_STATUSES, COPYRIGHT_STATUS_LABELS_UR, type CopyrightStatus } from "@/lib/constants/library";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";
import { AutoSubmitSelect } from "@/components/ui/AutoSubmitSelect";
import { PaginationNav } from "@/components/ui/PaginationNav";
import { Link } from "@/i18n/navigation";
import { pickName, pickTitle, type AppLocale } from "@/i18n/content";

/**
 * The digital library catalogue (Prompt 10 §1): server-rendered filtering by
 * subject, author, period, language, programme, academic year and publisher.
 * The filter bar is a native GET <form> (works without JavaScript; selects
 * submit themselves via AutoSubmitSelect); every result and facet count comes
 * from the query layer — nothing is hard-coded.
 *
 * Rendering model: the DEFAULT (filterless) view renders from cached queries
 * (minutes profile) and prerenders at build time, so the page is complete on
 * deployments without a runtime database. Filtered views (search, facet,
 * page > 1) stream per-request inside the Suspense boundary below; they need
 * a runtime database and degrade to the static default view when none is
 * reachable.
 */
interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as AppLocale;
  const t = await getTranslations({ locale, namespace: "library" });
  return { title: t("pageTitle"), description: t("pageDescription") };
}

function one(v: string | string[] | undefined): string | undefined {
  return typeof v === "string" && v.trim() !== "" ? v.trim() : undefined;
}

/** Integer searchParam within bounds — invalid values degrade to "unset". */
function intIn(v: string | undefined, min: number, max: number): number | undefined {
  if (!v) return undefined;
  const n = Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : undefined;
}

/** searchParams → validated LibraryQuery (bad values fall back honestly). */
function parseQuery(sp: Record<string, string | string[] | undefined>): LibraryQuery {
  const language = one(sp.language);
  const parsed = libraryQuerySchema.safeParse({
    q: one(sp.q),
    subject: one(sp.subject),
    author: one(sp.author),
    period: one(sp.period),
    language:
      language === "ARABIC" || language === "PERSIAN" || language === "URDU" ? language : undefined,
    programme: one(sp.programme),
    year: intIn(one(sp.year), 1, 15),
    publisher: one(sp.publisher),
    page: intIn(one(sp.page), 1, 200) ?? 1,
  });
  return parsed.success ? parsed.data : libraryQuerySchema.parse({ page: 1 });
}

/** Urdu/Arabic script test — recorded titles keep their own font and dir. */
const isUrdu = (s: string) => /[؀-ۿ]/.test(s);

/** True when the request carries any active filter (page > 1 counts). */
function hasFilters(query: LibraryQuery) {
  return !!(
    query.q ||
    query.subject ||
    query.author ||
    query.period ||
    query.language ||
    query.programme ||
    query.year ||
    query.publisher ||
    query.page > 1
  );
}

/** The default (filterless) view — prerendered at build time. */
const DEFAULT_QUERY = libraryQuerySchema.parse({ page: 1 });

const selectInput =
  "w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-sm focus:border-primary focus:outline-none";

/** Pagination hrefs keep every active filter. */
function pageHref(query: LibraryQuery, page: number) {
  const sp = new URLSearchParams();
  if (query.q) sp.set("q", query.q);
  if (query.subject) sp.set("subject", query.subject);
  if (query.author) sp.set("author", query.author);
  if (query.period) sp.set("period", query.period);
  if (query.language) sp.set("language", query.language);
  if (query.programme) sp.set("programme", query.programme);
  if (query.year) sp.set("year", String(query.year));
  if (query.publisher) sp.set("publisher", query.publisher);
  sp.set("page", String(page));
  return `/library?${sp.toString()}`;
}

/* ---------------------------------------------------------------------------
 * Shared view sections — rendered by the static default view below and by
 * the streamed filtered views (identical JSX, different query/result).
 * ------------------------------------------------------------------------- */

type Facets = Awaited<ReturnType<typeof libraryFacets>>;
type CatalogResult = Awaited<ReturnType<typeof listLibraryBooks>>;

async function FiltersForm({ locale, facets, query }: { locale: AppLocale; facets: Facets; query: LibraryQuery }) {
  const [t, tCommon] = await Promise.all([
    getTranslations({ locale, namespace: "library" }),
    getTranslations({ locale, namespace: "common" }),
  ]);

  const languages: Record<string, string> = {
    ARABIC: tCommon("languages.ARABIC"),
    PERSIAN: tCommon("languages.PERSIAN"),
    URDU: tCommon("languages.URDU"),
  };
  const languageLabel = (code: string) => languages[code] ?? code;

  // Academic-year options: the selected programme's duration, else 1..8.
  const selectedProgramme = facets.programmes.find((p) => p.slug === query.programme);
  const yearMax = selectedProgramme?.durationYears ?? 8;
  const yearOptions = Array.from({ length: yearMax }, (_, i) => i + 1);

  return (
    /* Filter bar — a plain GET form: server-rendered filtering, no client
       JS required (selects auto-submit where JS is available). */
    <form method="get" className="mb-6 rounded-lg border border-line bg-surface-raised p-4 shadow-card">
      <p className="text-sm font-bold">{t("filters.title")}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="space-y-1 sm:col-span-2 lg:col-span-2">
          <span className="block text-xs font-bold text-ink-muted">{t("filters.search")}</span>
          <input
            type="search"
            name="q"
            dir="rtl"
            lang="ur"
            defaultValue={query.q ?? ""}
            placeholder={t("filters.searchPlaceholder")}
            className={`${selectInput} font-urdu`}
          />
        </label>
        <label className="space-y-1">
          <span className="block text-xs font-bold text-ink-muted">{t("filters.subject")}</span>
          <AutoSubmitSelect
            name="subject"
            defaultValue={query.subject ?? ""}
            className={selectInput}
            options={[
              { value: "", label: `${t("filters.all")} — ${t("filters.subject")}` },
              ...facets.subjects.map((s) => ({
                value: s.slug,
                label: `${pickName(locale, s)} (${s.books})`,
              })),
            ]}
          />
        </label>
        <label className="space-y-1">
          <span className="block text-xs font-bold text-ink-muted">{t("filters.author")}</span>
          <AutoSubmitSelect
            name="author"
            defaultValue={query.author ?? ""}
            className={selectInput}
            options={[
              { value: "", label: `${t("filters.all")} — ${t("filters.author")}` },
              ...facets.authors.map((a) => ({
                value: a.slug,
                label: `${pickName(locale, a)} (${a.books})`,
              })),
            ]}
          />
        </label>
        <label className="space-y-1">
          <span className="block text-xs font-bold text-ink-muted">{t("filters.period")}</span>
          <AutoSubmitSelect
            name="period"
            defaultValue={query.period ?? ""}
            className={selectInput}
            options={[
              { value: "", label: `${t("filters.all")} — ${t("filters.period")}` },
              ...facets.periods.map((p) => ({ value: p.labelUr, label: `${p.labelUr} (${p.books})` })),
            ]}
          />
        </label>
        <label className="space-y-1">
          <span className="block text-xs font-bold text-ink-muted">{t("filters.language")}</span>
          <AutoSubmitSelect
            name="language"
            defaultValue={query.language ?? ""}
            className={selectInput}
            options={[
              { value: "", label: `${t("filters.all")} — ${t("filters.language")}` },
              ...facets.languages.map((l) => ({
                value: l.code,
                label: `${languageLabel(l.code)} (${l.books})`,
              })),
            ]}
          />
        </label>
        <label className="space-y-1">
          <span className="block text-xs font-bold text-ink-muted">{t("filters.programme")}</span>
          <AutoSubmitSelect
            name="programme"
            defaultValue={query.programme ?? ""}
            className={selectInput}
            options={[
              { value: "", label: `${t("filters.all")} — ${t("filters.programme")}` },
              ...facets.programmes.map((p) => ({ value: p.slug, label: pickTitle(locale, p) })),
            ]}
          />
        </label>
        <label className="space-y-1">
          <span className="block text-xs font-bold text-ink-muted">{t("filters.year")}</span>
          <AutoSubmitSelect
            name="year"
            defaultValue={query.year ? String(query.year) : ""}
            className={selectInput}
            options={[
              { value: "", label: `${t("filters.all")} — ${t("filters.year")}` },
              ...yearOptions.map((n) => ({ value: String(n), label: tCommon("yearLabel", { number: n }) })),
            ]}
          />
        </label>
        <label className="space-y-1">
          <span className="block text-xs font-bold text-ink-muted">{t("filters.publisher")}</span>
          <AutoSubmitSelect
            name="publisher"
            defaultValue={query.publisher ?? ""}
            className={selectInput}
            options={[
              { value: "", label: `${t("filters.all")} — ${t("filters.publisher")}` },
              ...facets.publishers.map((p) => ({
                value: p.nameUr,
                label: `${pickName(locale, p)} (${p.editions})`,
              })),
            ]}
          />
        </label>
        <div className="flex items-end gap-2">
          <button
            type="submit"
            className="rounded-md bg-primary px-4 py-2 text-sm font-bold text-on-primary hover:bg-primary-soft"
          >
            {t("filters.apply")}
          </button>
          <a href="?" className="rounded-md border border-line px-4 py-2 text-sm hover:border-primary/40">
            {t("filters.reset")}
          </a>
        </div>
      </div>
    </form>
  );
}

async function ResultsSection({ locale, query, result }: { locale: AppLocale; query: LibraryQuery; result: CatalogResult }) {
  const [t, tCommon] = await Promise.all([
    getTranslations({ locale, namespace: "library" }),
    getTranslations({ locale, namespace: "common" }),
  ]);

  const languages: Record<string, string> = {
    ARABIC: tCommon("languages.ARABIC"),
    PERSIAN: tCommon("languages.PERSIAN"),
    URDU: tCommon("languages.URDU"),
  };
  const languageLabel = (code: string) => languages[code] ?? code;

  /** Honest copyright vocabulary (§6) — Urdu constants, English dictionary. */
  const copyrightLabel = (status: string): string => {
    if (!(COPYRIGHT_STATUSES as readonly string[]).includes(status)) return status;
    return locale === "ur"
      ? COPYRIGHT_STATUS_LABELS_UR[status as CopyrightStatus]
      : t(`copyrightStatus.${status as CopyrightStatus}`);
  };

  const totalPages = Math.max(1, Math.ceil(result.total / query.perPage));
  const filtered =
    query.q ||
    query.subject ||
    query.author ||
    query.period ||
    query.language ||
    query.programme ||
    query.year ||
    query.publisher;

  return (
    <section>
      <h2 className="mb-4 flex flex-wrap items-center gap-3 text-xl font-bold text-primary">
        <span aria-hidden className="gold-rule inline-block w-8" />
        {t("resultCount", { count: result.total })}
      </h2>

      {result.books.length === 0 ? (
        <EmptyState
          title={t("emptyTitle")}
          body={t("emptyBody")}
          action={
            filtered ? (
              <Link href="/library" className="rounded-md bg-primary px-5 py-2 text-base text-on-primary">
                {t("filters.reset")}
              </Link>
            ) : undefined
          }
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {result.books.map((b) => {
            const title = pickTitle(locale, b);
            return (
              <li key={b.id} className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
                <Link href={`/library/${b.slug}`} className="block">
                  <p dir="rtl" lang="ar" className="font-arabic text-xl leading-[2] text-primary">
                    {b.titleAr}
                  </p>
                  <h3
                    dir={isUrdu(title) ? "rtl" : undefined}
                    lang={isUrdu(title) ? "ur" : undefined}
                    className={`mt-1 text-base font-bold text-ink ${isUrdu(title) ? "font-urdu" : "font-latin"}`}
                  >
                    {title}
                  </h3>
                </Link>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                  <Link href={`/authors/${b.author.slug}`} className="text-accent hover:underline">
                    <span className={isUrdu(pickName(locale, b.author)) ? "font-urdu" : "font-latin"}>
                      {pickName(locale, b.author)}
                    </span>
                  </Link>
                  <span aria-hidden className="text-ink-muted">·</span>
                  <Link href={`/subjects/${b.subject.slug}`} className="text-accent hover:underline">
                    <span className={isUrdu(pickName(locale, b.subject)) ? "font-urdu" : "font-latin"}>
                      {pickName(locale, b.subject)}
                    </span>
                  </Link>
                </p>
                <p className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-surface-alt px-2.5 py-1">
                    {languageLabel(b.originalLanguage)}
                  </span>
                  <span className="rounded-full bg-surface-alt px-2.5 py-1">
                    {t("chapterCount", { count: b._count.chapters })}
                  </span>
                  <span className="rounded-full bg-surface-alt px-2.5 py-1">
                    {t("publishedLessons", { count: b._count.lessons })}
                  </span>
                  <span className="rounded-full bg-primary/10 px-2.5 py-1 font-bold text-primary">
                    {copyrightLabel(b.copyrightStatus)}
                  </span>
                </p>
              </li>
            );
          })}
        </ul>
      )}

      <PaginationNav
        current={query.page}
        total={totalPages}
        hrefFor={(page) => pageHref(query, page)}
        pageOfLabel={t("pageOf", { current: query.page, total: totalPages })}
        ariaLabel={tCommon("page", { current: query.page, total: totalPages })}
        nextLabel={t("nextPage")}
        previousLabel={t("previousPage")}
      />
    </section>
  );
}

/* ---------------------------------------------------------------------------
 * Streamed filtered views. The default (filterless) URL renders nothing here
 * — the static default view above already covers it. A filtered URL renders
 * the form and results with the active filters and hides the static default
 * view. Needs a runtime database; when none is reachable it degrades to the
 * static default view (returns null, leaving the prerendered content).
 * ------------------------------------------------------------------------- */

async function FilteredLibraryView({
  locale,
  searchParams,
}: {
  locale: AppLocale;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = parseQuery(await searchParams);
  if (!hasFilters(query)) return null;

  let facets: Facets | null = null;
  let result: CatalogResult | null = null;
  try {
    [facets, result] = await Promise.all([libraryFacets(), listLibraryBooks(query)]);
  } catch {
    return null; // no runtime database: keep the prerendered default view
  }
  if (!facets || !result) return null;

  return (
    <>
      {/* Hide the static default view — this streamed view replaces it. */}
      <style>{`#library-default-view{display:none}`}</style>
      <FiltersForm locale={locale} facets={facets} query={query} />
      <ResultsSection locale={locale} query={query} result={result} />
    </>
  );
}

export default async function LibraryPage({ params, searchParams }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);

  // Static default view: cached queries prerender at build time (minutes
  // profile) so the page is complete on deployments without a runtime
  // database. Filtered views stream inside the Suspense boundary below.
  const [t, tNav, facets, defaultResult] = await Promise.all([
    getTranslations({ locale, namespace: "library" }),
    getTranslations({ locale, namespace: "navigation" }),
    libraryFacets(),
    listLibraryBooksCached(DEFAULT_QUERY),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: tNav("items.home"), href: "/" }, { label: tNav("items.library") }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{t("title")}</h1>
        <p className="mt-3 max-w-3xl text-base leading-8 text-ink-muted">{t("lead")}</p>
      </header>

      <div id="library-default-view">
        <FiltersForm locale={locale} facets={facets} query={DEFAULT_QUERY} />
        <ResultsSection locale={locale} query={DEFAULT_QUERY} result={defaultResult} />
      </div>

      <Suspense fallback={null}>
        <FilteredLibraryView locale={locale} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
