import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LoginForm } from "./LoginForm";
import type { AppLocale } from "@/i18n/content";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "auth" });
  return { title: t("login.title"), description: t("login.description") };
}

export default async function LoginPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  const tCommon = await getTranslations({ locale, namespace: "common" });

  return (
    <div className="ornament-band bg-primary-deep py-16">
      <div className="mx-auto max-w-md px-4">
        {/* useSearchParams is a request-time value → Suspense boundary (Cache Components) */}
        <Suspense
          fallback={
            <p className="py-24 text-center text-base text-header-ink">{tCommon("loading")}</p>
          }
        >
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
