import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { namePair, pickName, pickTitle, type AppLocale } from "@/i18n/content";
import { getSubject, programmeSlug, staticParams } from "@/server/queries/catalog";
import { BookCard } from "@/components/learn/Cards";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateStaticParams() {
  const { subjectSlugs } = await staticParams();
  return subjectSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as AppLocale;
  const [t, subject] = await Promise.all([
    getTranslations({ locale, namespace: "subjects" }),
    getSubject(slug),
  ]);
  return {
    title: subject ? pickName(locale, subject) : t("notFoundTitle"),
    description: subject?.descriptionUr,
  };
}

export default async function SubjectPage({ params }: Props) {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);

  const [t, tCommon, subject] = await Promise.all([
    getTranslations({ locale, namespace: "subjects" }),
    getTranslations({ locale, namespace: "common" }),
    getSubject(slug),
  ]);
  if (!subject) notFound();

  const { primary, secondary } = namePair(locale, subject);

  const usedIn = subject.programMappings
    .filter((m) => m.academicYear)
    .map((m) => ({
      programmeSlug: programmeSlug(
        m.academicYear.program.familyKey,
        m.academicYear.program.variantKey,
      ),
      programmeTitle: pickTitle(locale, m.academicYear.program),
      yearNumber: m.academicYear.yearNumber,
      yearTitle: pickTitle(locale, m.academicYear),
    }))
    .slice(0, 12);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tCommon("home"), href: "/" },
          { label: t("breadcrumb"), href: "/subjects" },
          { label: primary },
        ]}
      />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{primary}</h1>
        <p
          className="mt-1 text-sm text-ink-muted"
          dir={secondary === subject.nameEn ? "ltr" : "rtl"}
        >
          <span className={secondary === subject.nameEn ? "font-latin" : "font-urdu"}>
            {secondary}
          </span>
        </p>
        {subject.nameAr && (
          <p dir="rtl" lang="ar" className="font-arabic mt-1 text-lg text-ink-muted">
            {subject.nameAr}
          </p>
        )}
        <p className="font-urdu mt-3 max-w-3xl text-base leading-8" dir="rtl" lang="ur">
          {subject.descriptionUr}
        </p>
        {locale === "en" && (
          <p className="mt-1.5 text-xs leading-5 text-ink-muted">
            {tCommon("originalUrduContent")}
          </p>
        )}
      </header>

      {usedIn.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
            <span aria-hidden className="gold-rule inline-block w-8" />
            {t("usedInTitle")}
          </h2>
          <div className="flex flex-wrap gap-2">
            {usedIn.map((u) => (
              <Link
                key={`${u.programmeSlug}-${u.yearNumber}`}
                href={`/programmes/${u.programmeSlug}/years/${u.yearNumber}`}
                className="rounded-full border border-line bg-surface-raised px-4 py-1.5 text-sm text-ink transition-colors hover:border-primary/40 hover:text-primary"
              >
                {u.programmeTitle} · {u.yearTitle}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          {t("booksTitle", { count: subject.primaryBooks.length })}
        </h2>
        {subject.primaryBooks.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {subject.primaryBooks.map((b) => (
              <BookCard
                key={b.id}
                book={{
                  slug: b.slug,
                  titleAr: b.titleAr,
                  titleUr: b.titleUr,
                  titleEn: b.titleEn,
                  authorNameUr: b.author.nameUr,
                  authorNameEn: b.author.nameEn,
                  descriptionUr: b.descriptionUr,
                  originalLanguage: b.originalLanguage,
                  levelLabel: b.academicImportanceUr,
                  eraLabel: b.historicalPeriodUr,
                  verified: b.verificationStatus === "VERIFIED",
                }}
              />
            ))}
          </div>
        ) : (
          <EmptyState title={t("booksEmptyTitle")} body={t("booksEmptyBody")} />
        )}
      </section>

      <section>
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          {t("lessonsTitle", { count: subject.lessons.length })}
        </h2>
        {subject.lessons.length > 0 ? (
          <ul className="space-y-3">
            {subject.lessons.map((l) => (
              <li key={l.id}>
                <Link
                  href={`/read/${l.uniqueLessonCode}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card hover:border-primary/40"
                >
                  <span className="font-urdu text-base font-bold text-primary" dir="rtl" lang="ur">
                    {l.titleUr}
                  </span>
                  <span className="text-sm text-ink-muted">
                    <span className="font-urdu" dir="rtl" lang="ur">
                      {l.book.titleUr}
                    </span>{" "}
                    · {t("minutes", { minutes: l.estimatedDurationMinutes })}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title={t("lessonsEmptyTitle")}
            body={t("lessonsEmptyBody")}
            action={
              <Link
                href="/read/SARF-MZ-CH01-L01"
                className="rounded-md bg-primary px-5 py-2 text-base text-on-primary"
              >
                {t("lessonsEmptyAction")}
              </Link>
            }
          />
        )}
      </section>
    </div>
  );
}
