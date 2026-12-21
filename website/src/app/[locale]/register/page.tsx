import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { RegisterForm } from "@/components/student/RegisterForm";
import { programmeOptions } from "@/server/queries/student";
import type { AppLocale } from "@/i18n/content";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "auth" });
  return { title: t("register.title"), description: t("register.metaDescription") };
}

export default async function RegisterPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  const programmes = await programmeOptions();
  return (
    <div className="ornament-band bg-primary-deep py-16">
      <div className="mx-auto max-w-md px-4">
        <RegisterForm programmes={programmes} />
      </div>
    </div>
  );
}
