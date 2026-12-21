import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { prisma } from "@/server/db";
import { currentUser } from "@/server/auth/session";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";
import type { AppLocale } from "@/i18n/content";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "certificates" });
  return { title: t("meta.title"), description: t("meta.description") };
}

/** My certificates — session-owned rows, unrevoked only (Prompt 9 §7). */
async function CertificateList({ locale }: { locale: AppLocale }) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const t = await getTranslations({ locale, namespace: "certificates" });
  const dateLocale = locale === "ur" ? "ur-PK" : "en-GB";
  const scopeLabel: Record<string, string> = {
    PROGRAM: t("scope.PROGRAM"),
    SUBJECT: t("scope.SUBJECT"),
    BOOK: t("scope.BOOK"),
  };

  const certificates = await prisma.certificate.findMany({
    where: { userId: user.id, revokedAt: null },
    orderBy: { issuedAt: "desc" },
    include: { program: true, subject: true, book: true },
  });

  if (certificates.length === 0) {
    return <EmptyState title={t("list.emptyTitle")} body={t("list.emptyBody")} />;
  }

  return (
    <ul className="space-y-3">
      {certificates.map((c) => (
        <li
          key={c.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface-raised px-4 py-3 shadow-card"
        >
          <div className="min-w-0">
            <Link href={`/certificates/${c.serial}`} className="font-bold hover:text-primary">
              <span dir="rtl" lang="ur" className="font-urdu">{locale === "en" ? c.titleEn : c.titleUr}</span>
            </Link>
            <p className="mt-1 text-xs text-ink-muted tabular-nums">
              {c.serial} · {t("list.issuedOn", { date: new Date(c.issuedAt).toLocaleDateString(dateLocale) })}
              {c.programmeTitleUr ? (
                <>
                  {" · "}
                  <span dir="rtl" lang="ur" className="font-urdu">
                    {locale === "en" && c.programmeTitleEn ? c.programmeTitleEn : c.programmeTitleUr}
                  </span>
                </>
              ) : null}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-surface-alt px-3 py-0.5 text-xs font-bold text-ink-muted">
              {scopeLabel[c.scopeType] ?? c.scopeType}
            </span>
            <Link
              href={`/certificates/${c.serial}`}
              className="rounded-md border border-line px-3 py-1.5 text-sm font-bold hover:bg-surface-alt"
            >
              {t("list.view")}
            </Link>
            <Link
              href={`/verify/${c.serial}`}
              className="rounded-md border border-line px-3 py-1.5 text-sm font-bold hover:bg-surface-alt"
            >
              {t("list.verify")}
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default async function CertificatesPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  const [t, tCommon] = await Promise.all([
    getTranslations({ locale, namespace: "certificates" }),
    getTranslations({ locale, namespace: "common" }),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tCommon("home"), href: "/" },
          { label: t("list.title") },
        ]}
      />
      <h1 className="mb-2 text-3xl font-bold text-primary">{t("list.title")}</h1>
      <p className="mb-6 text-sm leading-7 text-ink-muted">{t("list.lead")}</p>
      <aside className="mb-8 rounded-md border-s-4 border border-warning/50 bg-warning/5 px-4 py-3">
        <p className="mb-1 text-base font-bold text-warning">{t("disclaimer.title")}</p>
        <p className="text-sm leading-7 text-ink-muted">{t("disclaimer.body")}</p>
      </aside>
      <Suspense fallback={<p className="py-16 text-center text-base text-ink-muted">{tCommon("loading")}</p>}>
        <CertificateList locale={locale} />
      </Suspense>
    </div>
  );
}
