import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { pickName, pickTitle, type AppLocale } from "@/i18n/content";
import { prisma } from "@/server/db";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { DataTable } from "@/components/ui/DataTable";
import {
  CertificateIssueForm,
  CertificateRevokeForm,
} from "@/components/admin/exam/CertificateForms";
import { CERTIFICATE_SCOPE_TYPES } from "@/lib/constants/assessment";

/**
 * Certificate management (exam CMS §5): list (serial, student, scope,
 * programme, issued/revoked), manual issue form, revoke action — and the
 * platform learning-completion disclaimer on the page itself (these are
 * Academy-issued records, NOT recognised institutional sanads/degrees/Ijazah).
 */

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "admin.certificates" });
  return { title: t("title"), description: t("description") };
}

export default async function AdminCertificatesPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  const tCerts = await getTranslations({ locale, namespace: "admin.certificates" });

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-24 text-center text-base text-ink-muted">
          {tCerts("loading")}
        </div>
      }
    >
      <CertificatesSection locale={locale} />
    </Suspense>
  );
}

async function CertificatesSection({ locale }: { locale: AppLocale }) {
  const [t, tCommon, tNav, tNavItems] = await Promise.all([
    getTranslations({ locale, namespace: "admin.certificates" }),
    getTranslations({ locale, namespace: "admin.common" }),
    getTranslations({ locale, namespace: "admin.nav" }),
    getTranslations({ locale, namespace: "navigation.items" }),
  ]);

  const [certificates, userRows, programmes, subjects, books, examinations] = await Promise.all([
    prisma.certificate.findMany({
      orderBy: { issuedAt: "desc" },
      take: 100,
      include: {
        user: { include: { profile: true } },
        program: true,
        subject: true,
        book: true,
      },
    }),
    prisma.user.findMany({
      where: { deletedAt: null, status: "ACTIVE" },
      select: { id: true, email: true, profile: { select: { displayName: true } } },
      orderBy: { email: "asc" },
      take: 500,
    }),
    prisma.curriculumProgram.findMany({
      where: { deletedAt: null },
      select: { id: true, titleUr: true, titleEn: true },
      orderBy: { titleUr: "asc" },
    }),
    prisma.subject.findMany({
      where: { deletedAt: null },
      select: { id: true, nameUr: true, nameEn: true },
      orderBy: { nameUr: "asc" },
    }),
    prisma.book.findMany({
      where: { deletedAt: null },
      select: { id: true, titleUr: true, titleEn: true },
      orderBy: { titleUr: "asc" },
    }),
    prisma.examination.findMany({
      select: { id: true, titleUr: true },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
  ]);

  const users = userRows.map((u) => ({
    id: u.id,
    name: u.profile?.displayName ? `${u.profile.displayName} (${u.email})` : u.email,
  }));

  const scopeLabels = Object.fromEntries(
    CERTIFICATE_SCOPE_TYPES.map((s) => [s, tCommon(`certScope.${s}`)]),
  ) as Record<string, string>;

  const dateLocale = locale === "ur" ? "ur-PK" : "en-GB";

  const target = (cert: (typeof certificates)[number]) => {
    if (cert.program) return pickTitle(locale, cert.program);
    if (cert.subject) return pickName(locale, cert.subject);
    if (cert.book) return pickTitle(locale, cert.book);
    return "—";
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tNavItems("home"), href: "/" },
          { label: tNav("root"), href: "/admin" },
          { label: tNav("certificates") },
        ]}
      />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{t("title")}</h1>
        <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">{t("lead")}</p>
      </header>

      {/* platform learning-completion disclaimer (Prompt 9 §7) */}
      <div className="mb-8 rounded-lg border-s-4 border-warning bg-warning/10 px-5 py-4">
        <p className="text-sm leading-7 text-ink">{t("disclaimer")}</p>
      </div>

      <CertificateIssueForm
        users={users}
        programmes={programmes}
        subjects={subjects}
        books={books}
        examinations={examinations}
      />

      <section className="mt-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          {t("listHeading", { count: certificates.length })}
        </h2>
        {certificates.length === 0 ? (
          <p className="rounded-lg border border-dashed border-line px-5 py-8 text-center text-ink-muted">
            {t("empty")}
          </p>
        ) : (
          <DataTable
            caption={t("listCaption")}
            columns={[
              { key: "serial", header: t("columns.serial") },
              { key: "student", header: t("columns.student") },
              { key: "scope", header: t("columns.scope") },
              { key: "target", header: t("columns.target") },
              { key: "issuedAt", header: t("columns.issuedAt") },
              { key: "status", header: t("columns.status") },
              { key: "actions", header: t("columns.actions") },
            ]}
            rows={certificates.map((c) => ({
              serial: (
                <span dir="ltr" className="font-latin font-bold tabular-nums">
                  {c.serial}
                </span>
              ),
              student: <span>{c.user.profile?.displayName ?? c.user.email}</span>,
              scope: (
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
                  {scopeLabels[c.scopeType] ?? c.scopeType}
                </span>
              ),
              target: (
                <span dir="rtl" lang="ur" className="font-urdu">
                  {target(c)}
                </span>
              ),
              issuedAt: <span className="tabular-nums">{c.issuedAt.toLocaleDateString(dateLocale)}</span>,
              status: (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    c.revokedAt ? "bg-danger/10 text-danger" : "bg-success/10 text-success"
                  }`}
                >
                  {c.revokedAt ? t("statusRevoked") : t("statusValid")}
                </span>
              ),
              actions: c.revokedAt ? "—" : <CertificateRevokeForm certificateId={c.id} />,
            }))}
          />
        )}
      </section>
    </div>
  );
}
