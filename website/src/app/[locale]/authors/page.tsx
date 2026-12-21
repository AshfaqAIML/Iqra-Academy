import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { listAuthorDirectory } from "@/server/queries/library";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";
import { Link } from "@/i18n/navigation";
import { pickName, type AppLocale } from "@/i18n/content";

/**
 * The author directory (Prompt 10 §2): every author with at least one book
 * in the catalogue — Arabic and Urdu names, verified life dates where they
 * exist (never invented) and the count of recorded works.
 */
interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as AppLocale;
  const t = await getTranslations({ locale, namespace: "authors" });
  return { title: t("pageTitle"), description: t("pageDescription") };
}

export default async function AuthorsPage({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);

  const [t, tCommon, tNav, authors] = await Promise.all([
    getTranslations({ locale, namespace: "authors" }),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "navigation" }),
    listAuthorDirectory(),
  ]);

  /** Verified life dates — only recorded values are shown (no invention). */
  const lifeDates = (a: (typeof authors)[number]): string | null => {
    if (a.birthYear == null && a.deathYear == null && a.deathYearHijri == null) return null;
    const parts: string[] = [];
    if (a.birthYear != null || a.deathYear != null) {
      parts.push(`${a.birthYear ?? "…"}–${a.deathYear ?? "…"}`);
    }
    if (a.deathYearHijri != null) parts.push(`${a.deathYearHijri} ${t("hijriYearSuffix")}`);
    return parts.join(" · ");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: tNav("items.home"), href: "/" }, { label: t("breadcrumb") }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{t("title")}</h1>
        <p className="mt-3 max-w-3xl text-base leading-8 text-ink-muted">{t("lead")}</p>
      </header>

      {authors.length === 0 ? (
        <EmptyState title={t("worksEmptyTitle")} body={t("subjectsEmptyBody")} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {authors.map((a) => {
            const dates = lifeDates(a);
            return (
              <li key={a.id}>
                <Link
                  href={`/authors/${a.slug}`}
                  className="flex h-full flex-col rounded-lg border border-line bg-surface-raised p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-raised"
                >
                  <p dir="rtl" lang="ar" className="font-arabic text-lg leading-[2] text-primary">
                    {a.nameAr}
                  </p>
                  <p className={`mt-1 text-base font-bold ${locale === "ur" ? "font-urdu" : "font-latin"}`}>
                    {pickName(locale, a)}
                  </p>
                  {locale === "en" && a.nameEn && (
                    <p className="mt-0.5 text-sm text-ink-muted font-urdu" dir="rtl" lang="ur">
                      {a.nameUr}
                    </p>
                  )}
                  <p className="mt-2 flex-1 text-sm text-ink-muted">
                    {dates ? (
                      <span className="tabular-nums">
                        {t("lifeDates")}: {dates}
                      </span>
                    ) : (
                      <span>{t("datesPending")}</span>
                    )}
                  </p>
                  <p className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-primary/10 px-2.5 py-1 font-bold text-primary">
                      {t("booksLabel", { count: a.books })}
                    </span>
                    {a.verified && (
                      <span className="rounded-full bg-success/10 px-2.5 py-1 text-success">
                        {tCommon("verifiedBadge")}
                      </span>
                    )}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
