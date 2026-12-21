import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { listSubjects } from "@/server/queries/catalog";
import { SUBJECT_GROUPS } from "@/lib/constants/curriculum";
import { SubjectCard } from "@/components/learn/Cards";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "subjects" });
  return { title: t("title"), description: t("description") };
}

export default async function SubjectsPage({ params }: PageProps) {
  const locale = (await params).locale as "ur" | "en";
  setRequestLocale(locale);

  const [t, tCommon] = await Promise.all([
    getTranslations({ locale, namespace: "subjects" }),
    getTranslations({ locale, namespace: "common" }),
  ]);
  const subjects = await listSubjects();

  // Taxonomy labels from the dictionary (no t.raw — explicit Record, §3).
  const groupLabels: Record<string, string> = {
    QURAN: t("groups.QURAN"),
    ARABIC: t("groups.ARABIC"),
    AQEEDAH: t("groups.AQEEDAH"),
    FIQH: t("groups.FIQH"),
    HADITH: t("groups.HADITH"),
    LOGIC: t("groups.LOGIC"),
    HISTORY: t("groups.HISTORY"),
    ETHICS: t("groups.ETHICS"),
  };
  const groups = SUBJECT_GROUPS.map((g) => ({
    key: g,
    label: groupLabels[g],
    subjects: subjects.filter((s) => s.groupKey === g),
  })).filter((g) => g.subjects.length > 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: tCommon("home"), href: "/" }, { label: t("breadcrumb") }]} />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{t("heading")}</h1>
        <p className="mt-3 max-w-3xl text-base leading-8 text-ink-muted">
          {t("lead", { count: subjects.length })}
        </p>
      </header>

      <div className="space-y-12">
        {groups.map((group) => (
          <section key={group.key}>
            <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
              <span aria-hidden className="gold-rule inline-block w-8" />
              {group.label}
              <span className="text-sm font-normal text-ink-muted">({group.subjects.length})</span>
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {group.subjects.map((s) => (
                <SubjectCard
                  key={s.id}
                  subject={s}
                  bookCount={s._count.primaryBooks}
                  lessonCount={s._count.lessons}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
