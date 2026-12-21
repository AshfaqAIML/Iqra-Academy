import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { prisma } from "@/server/db";
import { PrintButton } from "@/components/student/PrintButton";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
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
  return { title: `${t("view.title")} — ${t("meta.title")}` };
}

/** Print-friendly view of ONE of the student's certificates (A4-ish card). */
export default async function CertificateViewPage({ params }: Props) {
  const { locale: rawLocale, serial } = await params;
  const locale = rawLocale as AppLocale;
  setRequestLocale(locale);
  const certificate = await prisma.certificate.findFirst({
    where: { serial, revokedAt: null },
    include: { program: true, subject: true, book: true },
  });
  if (!certificate) notFound();

  const [t, tCommon] = await Promise.all([
    getTranslations({ locale, namespace: "certificates" }),
    getTranslations({ locale, namespace: "common" }),
  ]);
  const dateLocale = locale === "ur" ? "ur-PK" : "en-GB";
  const issued = new Date(certificate.issuedAt).toLocaleDateString(dateLocale);
  const programmeUr =
    certificate.programmeTitleUr ??
    (certificate.program ? certificate.program.titleUr : null) ??
    (certificate.subject ? certificate.subject.nameUr : null) ??
    (certificate.book ? certificate.book.titleUr : null);
  const programmeEn =
    certificate.programmeTitleEn ??
    (certificate.program ? certificate.program.titleEn : null) ??
    (certificate.subject ? certificate.subject.nameEn : null) ??
    (certificate.book ? certificate.book.titleEn : null);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tCommon("home"), href: "/" },
          { label: t("list.title"), href: "/certificates" },
          { label: certificate.serial },
        ]}
      />

      <PrintButton label={t("view.print")} />

      <article className="mx-auto rounded-xl border-4 border-double border-primary/50 bg-surface-raised p-8 shadow-card sm:p-12 print:border-primary print:shadow-none">
        <header className="border-b border-line pb-6 text-center">
          <p className="text-2xl font-bold text-primary font-urdu" dir="rtl" lang="ur">{t("cert.academyUr")}</p>
          <p className="mt-1 text-base text-ink-muted">{t("cert.academyEn")}</p>
        </header>

        <div className="space-y-6 py-8 text-center">
          <h1 className="text-2xl font-bold text-primary font-urdu" dir="rtl" lang="ur">{t("cert.ofCompletionUr")}</h1>
          <p className="text-base text-ink-muted">{t("cert.ofCompletionEn")}</p>

          <p className="text-base text-ink-muted font-urdu" dir="rtl" lang="ur">{t("cert.awardedToUr")}</p>
          <p className="text-3xl font-bold leading-[2.2] text-ink font-urdu" dir="rtl" lang="ur">
            {certificate.studentNameUr}
          </p>
          <p className="text-lg text-ink-muted">{certificate.studentNameEn}</p>

          <p className="text-base text-ink-muted font-urdu" dir="rtl" lang="ur">{t("cert.forCompletingUr")}</p>
          <p className="text-xl font-bold leading-[2] text-primary font-urdu" dir="rtl" lang="ur">
            {certificate.titleUr}
          </p>
          <p className="text-base text-ink-muted">{certificate.titleEn}</p>

          {programmeUr && (
            <p className="text-sm text-ink-muted">
              {t("view.programme", { title: "" })}{" "}
              <span dir="rtl" lang="ur" className="font-urdu font-bold">
                {locale === "en" && programmeEn ? programmeEn : programmeUr}
              </span>
            </p>
          )}
        </div>

        <footer className="space-y-4 border-t border-line pt-6 text-center">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-sm text-ink-muted tabular-nums">
            <span>{t("view.serial", { serial: certificate.serial })}</span>
            <span>{t("view.issuedOn", { date: issued })}</span>
          </div>
          <p className="text-xs leading-6 text-ink-muted font-urdu" dir="rtl" lang="ur">
            {t("cert.disclaimerUr")}
          </p>
          <p className="text-xs leading-6 text-ink-muted">{t("cert.disclaimerEn")}</p>
        </footer>
      </article>
    </div>
  );
}
