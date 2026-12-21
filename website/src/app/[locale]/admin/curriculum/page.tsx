import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { pickTitle, type AppLocale } from "@/i18n/content";
import {
  listProgrammeComparison,
  getProgrammeValidation,
  institutionByName,
} from "@/server/queries/catalog";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "admin.curriculum" });
  return { title: t("title"), description: t("description") };
}

export default async function AdminCurriculumPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);

  const [t, tCommon, tNav, tNavItems] = await Promise.all([
    getTranslations({ locale, namespace: "admin.curriculum" }),
    getTranslations({ locale, namespace: "admin.common" }),
    getTranslations({ locale, namespace: "admin.nav" }),
    getTranslations({ locale, namespace: "navigation.items" }),
  ]);
  const [comparison, ashrafia] = await Promise.all([
    listProgrammeComparison(),
    institutionByName("Al-Jamiatul Ashrafia"),
  ]);
  const validations = await Promise.all(
    comparison.map(async (p) => {
      const v = await getProgrammeValidation(p.slug);
      const version = v?.versions.find((x) => x.status === "ACTIVE");
      return {
        slug: p.slug,
        authority: version?.authority ?? null,
        versionLabel: version?.versionLabel ?? null,
      };
    }),
  );
  const validationBySlug = new Map(validations.map((v) => [v.slug, v]));

  const authorityLabels: Record<string, string> = {
    INSTITUTIONAL: tCommon("authority.INSTITUTIONAL"),
    ACADEMY_DESIGNED: tCommon("authority.ACADEMY_DESIGNED"),
  };
  const verificationLabels: Record<string, string> = {
    VERIFIED: tCommon("verification.VERIFIED"),
    RESEARCHING: tCommon("verification.RESEARCHING"),
    PENDING: tCommon("verification.PENDING"),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tNavItems("home"), href: "/" },
          { label: tNav("root"), href: "/admin" },
          { label: tNav("curriculum") },
        ]}
      />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{t("title")}</h1>
        <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">
          {t("lead")}
        </p>
      </header>

      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          {t("programmesSection")}
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {comparison.map((p) => {
            const v = validationBySlug.get(p.slug);
            return (
              <Card key={p.id}>
                <CardHeader
                  title={pickTitle(locale, p)}
                  action={
                    <span className="rounded-full bg-primary/10 px-3 py-0.5 text-sm font-bold text-primary">
                      {tCommon("yearsCount", { count: p.durationYears })}
                    </span>
                  }
                />
                <CardBody className="space-y-2 text-sm leading-7">
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-1">
                    <dt className="text-ink-muted">{t("fields.academicYears")}</dt>
                    <dd className="tabular-nums">{p.yearsCount}</dd>
                    <dt className="text-ink-muted">{t("fields.subjects")}</dt>
                    <dd className="tabular-nums">{p.subjectCount}</dd>
                    <dt className="text-ink-muted">{t("fields.prescribedBooks")}</dt>
                    <dd className="tabular-nums">{p.bookCount}</dd>
                    <dt className="text-ink-muted">{t("fields.mappedChapters")}</dt>
                    <dd className="tabular-nums">
                      {t("mappedChaptersValue", {
                        mapped: p.mappedChapterCount,
                        books: p.booksWithChapterCoverage,
                      })}
                    </dd>
                    {p.institutionalReferences.length > 0 && (
                      <>
                        <dt className="text-ink-muted">{t("fields.institutionalReferences")}</dt>
                        <dd>
                          {p.institutionalReferences.map((r) => (
                            <span
                              key={r.versionLabel}
                              className="me-1 rounded-full bg-accent/10 px-2 py-0.5 text-xs text-accent"
                            >
                              {locale === "en" ? r.institutionEn : r.institutionUr}
                            </span>
                          ))}
                        </dd>
                      </>
                    )}
                    <dt className="text-ink-muted">{t("fields.totalHours")}</dt>
                    <dd className="tabular-nums">{p.totalHours}</dd>
                    <dt className="text-ink-muted">{t("fields.version")}</dt>
                    <dd>{v?.versionLabel ?? "—"}</dd>
                    <dt className="text-ink-muted">{t("fields.authority")}</dt>
                    <dd>{v?.authority ? authorityLabels[v.authority.authorityType] ?? "—" : "—"}</dd>
                    <dt className="text-ink-muted">{t("fields.verification")}</dt>
                    <dd>
                      {v?.authority ? (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            v.authority.verificationStatus === "VERIFIED"
                              ? "bg-success/10 text-success"
                              : v.authority.verificationStatus === "RESEARCHING"
                                ? "bg-warning/10 text-warning"
                                : "bg-surface-alt text-ink-muted"
                          }`}
                        >
                          {verificationLabels[v.authority.verificationStatus] ?? v.authority.verificationStatus}
                        </span>
                      ) : (
                        "—"
                      )}
                    </dd>
                  </dl>
                  <Link
                    href={`/admin/curriculum/${p.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-base font-bold text-on-primary hover:bg-primary-soft"
                  >
                    {t("manage")}
                    <span aria-hidden className="rtl:hidden">→</span>
                    <span aria-hidden className="ltr:hidden">←</span>
                  </Link>
                </CardBody>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Source / validation records */}
      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          {t("sources.title")}
        </h2>
        <div className="space-y-3">
          {validations
            .filter((v) => v.authority)
            .map((v) => (
              <article
                key={v.slug}
                className="rounded-lg border border-line bg-surface-raised p-5 shadow-card"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-primary">
                    {pickTitle(locale, comparison.find((p) => p.slug === v.slug)!)}
                  </h3>
                  <span className="rounded-full bg-surface-alt px-3 py-0.5 text-xs font-bold">
                    {v.authority!.authorityType === "INSTITUTIONAL"
                      ? authorityLabels.INSTITUTIONAL
                      : authorityLabels.ACADEMY_DESIGNED}{" "}
                    · {verificationLabels[v.authority!.verificationStatus]}
                  </span>
                </div>
                {v.authority!.sourcePublicationUr && (
                  <p className="mt-2 text-sm leading-7 text-ink-muted">
                    {v.authority!.sourceAcademicYear
                      ? t("sources.sourceWithYear", {
                          publication: v.authority!.sourcePublicationUr,
                          year: v.authority!.sourceAcademicYear,
                        })
                      : t("sources.sourceOnly", { publication: v.authority!.sourcePublicationUr })}
                  </p>
                )}
                {v.authority!.evidenceUr && (
                  <p dir="rtl" lang="ur" className="font-urdu mt-1 text-sm leading-7 text-ink-muted">
                    {v.authority!.evidenceUr}
                  </p>
                )}
                {v.authority!.sourceUrl && (
                  <p dir="ltr" className="mt-1 text-end">
                    <span className="font-latin break-all text-xs text-accent">
                      {v.authority!.sourceUrl}
                    </span>
                  </p>
                )}
              </article>
            ))}
          {ashrafia && (
            <p className="rounded-lg border border-dashed border-line px-5 py-4 text-sm leading-7 text-ink-muted">
              {t("sources.institutionalRecordLabel")}{" "}
              <strong dir="rtl" lang="ur" className="font-urdu text-ink">{ashrafia.nameUr}</strong> —{" "}
              <span dir="rtl" lang="ur" className="font-urdu">{ashrafia.notesUr}</span>
            </p>
          )}
        </div>
      </section>

      <p className="text-sm leading-7 text-ink-muted">
        {t("comparePrefix")}{" "}
        <Link href="/curricula/compare" className="font-bold text-accent hover:underline">
          {t("compareLink")}
        </Link>{" "}
        {t("compareSuffix")}
      </p>
    </div>
  );
}
