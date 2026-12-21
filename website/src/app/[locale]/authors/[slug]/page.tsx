import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { getAuthorDetail, getBookDetail } from "@/server/queries/library";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";
import { Link } from "@/i18n/navigation";
import { pickName, pickTitle, type AppLocale } from "@/i18n/content";

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

// The profile combines a cached directory row with per-request book detail
// (lesson codes) — rendered on demand, never prerendered.
export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as AppLocale;
  const [t, author] = await Promise.all([getTranslations({ locale, namespace: "authors" }), getAuthorDetail(slug)]);
  return {
    title: author ? pickName(locale, author) : t("notFoundTitle"),
    description: author?.bioUr ?? t("pageDescription"),
  };
}

/** Urdu/Arabic script test — recorded names keep their original language. */
const isUrdu = (s: string) => /[؀-ۿ]/.test(s);

export default async function AuthorPage({ params }: Props) {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const author = await getAuthorDetail(slug);
  if (!author) notFound();

  const [t, tCommon, tNav, tLibrary] = await Promise.all([
    getTranslations({ locale, namespace: "authors" }),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "navigation" }),
    getTranslations({ locale, namespace: "library" }),
  ]);

  // Associated learning materials: published lessons across this author's
  // books, resolved through the book-detail contract (lesson codes).
  const bookDetails = await Promise.all(author.books.map((b) => getBookDetail(b.slug)));
  const lessons = bookDetails
    .flatMap((b) => (b ? b.lessons : []))
    .sort((a, b) => a.orderIndex - b.orderIndex);

  // Only VERIFIED references are displayed publicly (§2 — never invent).
  const verifiedReferences = author.references.filter((r) => r.verificationStatus === "VERIFIED");

  /** Verified life dates — only recorded values, never computed. */
  const lifeDates = (() => {
    if (author.birthYear == null && author.deathYear == null && author.deathYearHijri == null) return null;
    const parts: string[] = [];
    if (author.birthYear != null || author.deathYear != null) {
      parts.push(`${author.birthYear ?? "…"}–${author.deathYear ?? "…"}`);
    }
    if (author.deathYearHijri != null) parts.push(`${author.deathYearHijri} ${t("hijriYearSuffix")}`);
    return parts.join(" · ");
  })();

  const namePrimary = pickName(locale, author);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tNav("items.home"), href: "/" },
          { label: t("breadcrumb"), href: "/authors" },
          { label: namePrimary },
        ]}
      />

      <header className="ornament-band rounded-lg border border-line bg-surface-raised p-6 shadow-card md:p-8">
        <p dir="rtl" lang="ar" className="font-arabic text-2xl leading-[2.2] text-primary">
          {author.nameAr}
        </p>
        <h1 className={`mt-2 text-2xl font-bold ${isUrdu(namePrimary) ? "font-urdu" : "font-latin"}`}>
          {namePrimary}
        </h1>
        {(locale === "en" ? author.nameUr : author.nameEn) && (
          <p
            className={`mt-1 text-base text-ink-muted ${locale === "en" ? "font-urdu" : "font-latin"}`}
            dir={locale === "en" ? "rtl" : "ltr"}
            lang={locale === "en" ? "ur" : "en"}
          >
            {locale === "en" ? author.nameUr : author.nameEn}
          </p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="tabular-nums rounded-full bg-surface-alt px-3 py-1">
            {lifeDates ? `${t("lifeDates")}: ${lifeDates}` : t("datesPending")}
          </span>
          {author.verifiedAt && (
            <span className="rounded-full bg-success/10 px-3 py-1 text-success">{tCommon("verifiedBadge")}</span>
          )}
          <span className="rounded-full bg-primary/10 px-3 py-1 font-bold text-primary">
            {t("booksLabel", { count: author.books.length })}
          </span>
        </div>
        {locale === "en" && (
          <p className="mt-3 text-sm italic text-ink-muted">{tCommon("originalUrduContent")}</p>
        )}
      </header>

      <div className="mt-8 space-y-10">
        {/* §2 — scholarly background: only the recorded biography */}
        <section>
          <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
            <span aria-hidden className="gold-rule inline-block w-8" />
            {t("backgroundTitle")}
          </h2>
          {author.bioUr ? (
            <p className="font-urdu rounded-lg border border-line bg-surface-raised px-5 py-4 text-base leading-8 shadow-card" dir="rtl" lang="ur">
              {author.bioUr}
            </p>
          ) : (
            <EmptyState title={t("bioEmptyTitle")} body={t("bioEmptyBody")} />
          )}
        </section>

        {/* §2 — major works */}
        <section>
          <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
            <span aria-hidden className="gold-rule inline-block w-8" />
            {t("majorWorksTitle")} ({author.books.length})
          </h2>
          {author.books.length > 0 ? (
            <ul className="grid gap-4 md:grid-cols-2">
              {author.books.map((b) => (
                <li key={b.id} className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
                  <Link href={`/library/${b.slug}`} className="block">
                    <h3 className={`text-base font-bold text-primary ${isUrdu(pickTitle(locale, b)) ? "font-urdu" : "font-latin"}`}>
                      {pickTitle(locale, b)}
                    </h3>
                  </Link>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                    <Link href={`/subjects/${b.subject.slug}`} className="text-accent hover:underline">
                      <span className={isUrdu(pickName(locale, b.subject)) ? "font-urdu" : "font-latin"}>
                        {pickName(locale, b.subject)}
                      </span>
                    </Link>
                    {b._count.lessons > 0 && (
                      <>
                        <span aria-hidden className="text-ink-muted">·</span>
                        <span className="text-ink-muted">
                          {t("lessonsLabel", { count: b._count.lessons })}
                        </span>
                      </>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title={t("worksEmptyTitle")} body={t("subjectsEmptyBody")} />
          )}
        </section>

        {/* §2 — related subjects */}
        <section>
          <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
            <span aria-hidden className="gold-rule inline-block w-8" />
            {t("relatedSubjectsTitle")}
          </h2>
          {author.relatedSubjects.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {author.relatedSubjects.map((s) => (
                <Link
                  key={s.slug}
                  href={`/subjects/${s.slug}`}
                  className="rounded-full border border-line bg-surface-raised px-4 py-1.5 text-sm transition-colors hover:border-primary/40 hover:text-primary"
                >
                  <span className={isUrdu(pickName(locale, s)) ? "font-urdu" : "font-latin"}>
                    {pickName(locale, s)}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState title={t("subjectsEmptyTitle")} body={t("subjectsEmptyBody")} />
          )}
        </section>

        {/* §2 — associated learning materials (published lessons) */}
        <section>
          <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
            <span aria-hidden className="gold-rule inline-block w-8" />
            {t("materialsTitle")} ({lessons.length})
          </h2>
          {lessons.length > 0 ? (
            <ul className="space-y-3">
              {lessons.map((l) => (
                <li key={l.id}>
                  <Link
                    href={`/read/${l.uniqueLessonCode}`}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface-raised px-5 py-3 shadow-card hover:border-primary/40"
                  >
                    <span className="font-urdu text-base font-bold text-primary" dir="rtl" lang="ur">
                      {l.titleUr}
                    </span>
                    <span className="font-latin text-xs text-ink-muted" dir="ltr">
                      {l.uniqueLessonCode}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title={t("materialsEmptyTitle")} body={t("materialsEmptyBody")} />
          )}
        </section>

        {/* §2 — verified scholarly references */}
        <section>
          <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
            <span aria-hidden className="gold-rule inline-block w-8" />
            {t("referencesTitle")}
          </h2>
          {verifiedReferences.length > 0 ? (
            <ul className="space-y-3">
              {verifiedReferences.map((r) => (
                <li
                  key={r.id}
                  className="font-urdu rounded-lg border border-line bg-surface-raised px-5 py-3 text-sm leading-7 shadow-card"
                  dir="rtl"
                  lang="ur"
                >
                  {r.citationUr}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title={t("referencesEmptyTitle")} body={t("referencesEmptyBody")} />
          )}
        </section>

        <p className="text-sm text-ink-muted">
          <Link href="/library" className="text-accent hover:underline">
            {tNav("items.library")}
          </Link>{" "}
          · {tLibrary("lead")}
        </p>
      </div>
    </div>
  );
}
