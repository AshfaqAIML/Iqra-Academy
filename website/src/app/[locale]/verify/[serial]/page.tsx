import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { prisma } from "@/server/db";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Callout } from "@/components/ui/Callout";
import type { AppLocale } from "@/i18n/content";

// Serial lookups are per-request (revocation changes validity) — a blocking
// dynamic route, never prerendered.
export const instant = false;

interface Props {
  params: Promise<{ locale: string; serial: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "certificates" });
  return { title: t("verify.title") };
}

/**
 * PUBLIC certificate verification (no login — the proxy does not gate /verify).
 * Lookup by serial: valid → details; revoked → revoked state; unknown → a
 * clearly-labelled not-found state (rendered, not a 404, so verifiers can
 * read the meaning).
 */
export default async function VerifyCertificatePage({ params }: Props) {
  const { locale: rawLocale, serial } = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const [t, tCommon] = await Promise.all([
    getTranslations({ locale, namespace: "certificates" }),
    getTranslations({ locale, namespace: "common" }),
  ]);
  const dateLocale = locale === "ur" ? "ur-PK" : "en-GB";
  const scopeLabel: Record<string, string> = {
    PROGRAM: t("scope.PROGRAM"),
    SUBJECT: t("scope.SUBJECT"),
    BOOK: t("scope.BOOK"),
  };

  const certificate = await prisma.certificate.findUnique({
    where: { serial },
    include: { program: true, subject: true, book: true },
  });

  const programmeUr =
    certificate?.programmeTitleUr ??
    (certificate?.program ? certificate.program.titleUr : null) ??
    (certificate?.subject ? certificate.subject.nameUr : null) ??
    (certificate?.book ? certificate.book.titleUr : null);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Breadcrumbs items={[{ label: tCommon("home"), href: "/" }, { label: t("verify.title") }]} />
      <h1 className="mb-2 text-3xl font-bold text-primary">{t("verify.title")}</h1>
      <p className="mb-8 text-sm leading-7 text-ink-muted">{t("verify.lead")}</p>

      {!certificate ? (
        <Callout variant="important" title={t("verify.unknownTitle")}>
          <p>{t("verify.unknownBody")}</p>
          <p className="mt-2 text-sm tabular-nums">{t("verify.labelSerial")}: {serial}</p>
        </Callout>
      ) : certificate.revokedAt ? (
        <Callout variant="important" title={t("verify.revokedTitle")}>
          <p>{t("verify.revokedBody")}</p>
        </Callout>
      ) : (
        <>
          <Callout variant="revision" title={t("verify.validTitle")}>
            <p>{t("verify.validBody")}</p>
          </Callout>
          <dl className="mt-6 grid gap-x-8 gap-y-3 rounded-lg border border-line bg-surface-raised px-5 py-5 shadow-card sm:grid-cols-2">
            <div>
              <dt className="text-sm font-bold text-ink-muted">{t("verify.labelSerial")}</dt>
              <dd className="mt-1 text-base tabular-nums">{certificate.serial}</dd>
            </div>
            <div>
              <dt className="text-sm font-bold text-ink-muted">{t("verify.labelTitle")}</dt>
              <dd className="mt-1 text-base">
                <span dir="rtl" lang="ur" className="font-urdu">{locale === "en" ? certificate.titleEn : certificate.titleUr}</span>
              </dd>
            </div>
            <div>
              <dt className="text-sm font-bold text-ink-muted">{t("verify.labelStudent")}</dt>
              <dd className="mt-1 text-base">
                <span dir="rtl" lang="ur" className="font-urdu">{locale === "en" ? certificate.studentNameEn : certificate.studentNameUr}</span>
              </dd>
            </div>
            <div>
              <dt className="text-sm font-bold text-ink-muted">{t("verify.labelScope")}</dt>
              <dd className="mt-1 text-base">{scopeLabel[certificate.scopeType] ?? certificate.scopeType}</dd>
            </div>
            {programmeUr && (
              <div>
                <dt className="text-sm font-bold text-ink-muted">{t("verify.labelProgramme")}</dt>
                <dd className="mt-1 text-base">
                  <span dir="rtl" lang="ur" className="font-urdu">{programmeUr}</span>
                </dd>
              </div>
            )}
            <div>
              <dt className="text-sm font-bold text-ink-muted">{t("verify.labelIssued")}</dt>
              <dd className="mt-1 text-base tabular-nums">
                {new Date(certificate.issuedAt).toLocaleDateString(dateLocale)}
              </dd>
            </div>
          </dl>
          <aside className="mt-6 rounded-md border-s-4 border border-warning/50 bg-warning/5 px-4 py-3">
            <p className="mb-1 text-base font-bold text-warning">{t("disclaimer.title")}</p>
            <p className="text-sm leading-7 text-ink-muted">{t("disclaimer.body")}</p>
          </aside>
        </>
      )}
    </div>
  );
}
