import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { AppLocale } from "@/i18n/content";
import { listTeachers } from "@/server/queries/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";
import { Callout } from "@/components/ui/Callout";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const [tNav, tTeachers] = await Promise.all([
    getTranslations({ locale, namespace: "navigation" }),
    getTranslations({ locale, namespace: "teachers" }),
  ]);
  return { title: tNav("items.teachers"), description: tTeachers("description") };
}

export default async function TeachersPage({ params }: PageProps) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);

  const [tNav, tTeachers, tContact, tCommon] = await Promise.all([
    getTranslations({ locale, namespace: "navigation" }),
    getTranslations({ locale, namespace: "teachers" }),
    getTranslations({ locale, namespace: "contact" }),
    getTranslations({ locale, namespace: "common" }),
  ]);
  const teachers = await listTeachers();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Breadcrumbs items={[{ label: tNav("items.home"), href: "/" }, { label: tNav("items.teachers") }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{tTeachers("listTitle")}</h1>
        <p className="mt-3 max-w-3xl text-base leading-8 text-ink-muted">{tTeachers("lead")}</p>
      </header>

      {teachers.length > 0 ? (
        <>
          {/* bioUr is scholarly content — it stays in its original Urdu (§5) */}
          {locale === "en" && (
            <p className="mb-4 text-sm text-ink-muted">{tCommon("originalUrduContent")}</p>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {teachers.map((teacher) => (
              <article
                key={teacher.id}
                className="flex flex-col rounded-lg border border-line bg-surface-raised p-5 shadow-card"
              >
                <h2 className="text-lg font-bold text-primary">
                  {teacher.user.profile?.displayName ?? tTeachers("fallbackName")}
                </h2>
                {teacher.bioUr && (
                  <p className="font-urdu mt-2 text-sm leading-7 text-ink-muted" dir="rtl" lang="ur">
                    {teacher.bioUr}
                  </p>
                )}
              </article>
            ))}
          </div>
        </>
      ) : (
        <EmptyState title={tTeachers("emptyTitle")} body={tTeachers("emptyBody")} />
      )}

      <div className="mt-8">
        <Callout variant="revision" title={tContact("topics.TEACHING")}>
          {tTeachers("calloutBody")}
        </Callout>
      </div>
    </div>
  );
}
