import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { prisma } from "@/server/db";
import { currentUser } from "@/server/auth/session";
import { programmeOptions } from "@/server/queries/student";
import { ProfileForm } from "@/components/student/ProfileForm";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import type { AppLocale } from "@/i18n/content";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "profile" });
  return { title: t("title"), description: t("metaDescription") };
}

async function Profile({ locale }: { locale: AppLocale }) {
  const user = await currentUser();
  if (!user) redirect("/login");

  const [programmes, row] = await Promise.all([
    programmeOptions(),
    prisma.user.findUnique({
      where: { id: user.id },
      select: {
        email: true,
        profile: { select: { displayName: true, preferredLanguage: true, theme: true, readingMode: true } },
        studentProfile: { select: { defaultProgramId: true, studyPreferencesUr: true } },
      },
    }),
  ]);

  const [t, tCommon] = await Promise.all([
    getTranslations({ locale, namespace: "profile" }),
    getTranslations({ locale, namespace: "common" }),
  ]);
  const profile = row?.profile;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title={t("account")} description={t("accountDescription")} />
        <CardBody className="space-y-2 text-base">
          <p>
            {t("email")}: <span dir="ltr" className="font-latin">{row?.email ?? user.email}</span>
          </p>
          <p>
            {t("role")}:{" "}
            {user.roles.length > 0
              ? <span dir="ltr" className="font-latin">{user.roles.join(" · ")}</span>
              : t("studentRole")}
          </p>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title={t("preferences")} description={t("preferencesDescription")} />
        <CardBody>
          <ProfileForm
            initial={{
              displayName: profile?.displayName ?? user.displayName,
              preferredLanguage: profile?.preferredLanguage ?? "ur",
              theme: profile?.theme ?? "emerald",
              readingMode: profile?.readingMode ?? "day",
              defaultProgramId: row?.studentProfile?.defaultProgramId ?? null,
              studyPreferencesUr: row?.studentProfile?.studyPreferencesUr ?? null,
            }}
            programmes={programmes}
          />
        </CardBody>
      </Card>
    </div>
  );
}

export default async function ProfilePage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  const [t, tCommon] = await Promise.all([
    getTranslations({ locale, namespace: "profile" }),
    getTranslations({ locale, namespace: "common" }),
  ]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Breadcrumbs items={[{ label: tCommon("home"), href: "/" }, { label: t("title") }]} />
      <h1 className="mb-6 text-3xl font-bold text-primary">{t("title")}</h1>
      <Suspense fallback={<p className="py-16 text-center text-base text-ink-muted">{tCommon("loading")}</p>}>
        <Profile locale={locale} />
      </Suspense>
    </div>
  );
}
