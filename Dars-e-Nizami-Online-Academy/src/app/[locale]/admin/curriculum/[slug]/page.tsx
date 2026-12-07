import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { pickTitle, type AppLocale } from "@/i18n/content";
import { notFound } from "next/navigation";
import {
  getProgramme,
  getYearDetail,
  listSubjects,
  listBooks,
  staticParams,
} from "@/server/queries/catalog";
import { YearEditor } from "@/components/admin/YearEditor";
import { CurriculumForms } from "@/components/admin/CurriculumForms";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateStaticParams() {
  const { programmeSlugs } = await staticParams();
  return programmeSlugs.map((slug) => ({ slug }));
}

/** Script-aware title span: Urdu titles keep their own direction and font. */
function PickedTitle({ text, className = "" }: { text: string; className?: string }) {
  const urdu = /[؀-ۿ]/.test(text);
  return (
    <span
      dir={urdu ? "rtl" : undefined}
      lang={urdu ? "ur" : undefined}
      className={`${urdu ? "font-urdu " : ""}${className}`}
    >
      {text}
    </span>
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as AppLocale;
  const t = await getTranslations({ locale, namespace: "admin.curriculum" });
  const programme = await getProgramme(slug);
  return {
    title: programme ? t("pageTitle", { title: pickTitle(locale, programme) }) : t("title"),
  };
}

export default async function AdminProgrammeCurriculumPage({ params }: Props) {
  const locale = (await params).locale as AppLocale;
  setRequestLocale(locale);
  const { slug } = await params;

  const programme = await getProgramme(slug);
  if (!programme) notFound();

  const [t, tNav, tNavItems] = await Promise.all([
    getTranslations({ locale, namespace: "admin.curriculum" }),
    getTranslations({ locale, namespace: "admin.nav" }),
    getTranslations({ locale, namespace: "navigation.items" }),
  ]);

  const years = await Promise.all(
    programme.years.map(async (y) => {
      const detail = await getYearDetail(slug, y.yearNumber);
      return detail
        ? {
            year: {
              id: detail.year.id,
              yearNumber: detail.year.yearNumber,
              titleUr: detail.year.titleUr,
              titleEn: detail.year.titleEn,
              objectivesUr: detail.year.objectivesUr,
              revisionUnitsUr: detail.year.revisionUnitsUr,
              examinationsUr: detail.year.examinationsUr,
              completionCriteriaUr: detail.year.completionCriteriaUr,
              totalLearningHours: detail.year.totalLearningHours,
            },
            mappings: detail.mappings.map((m) => ({
              id: m.id,
              subjectNameUr: m.subject.nameUr,
              subjectNameEn: m.subject.nameEn,
              objectivesUr: m.objectivesUr,
              learningHours: m.learningHours,
              assessmentRequirementsUr: m.assessmentRequirementsUr,
              bookListUr: m.bookMappings
                .map((b) => `${b.book.titleUr}${b.objectivesUr ? ` (${b.objectivesUr})` : ""}`)
                .join("، "),
            })),
          }
        : null;
    }),
  );

  const [subjects, books] = await Promise.all([listSubjects(), listBooks()]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: tNavItems("home"), href: "/" },
          { label: tNav("root"), href: "/admin" },
          { label: tNav("curriculum"), href: "/admin/curriculum" },
          { label: pickTitle(locale, programme) },
        ]}
      />

      <header className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-primary">
            <PickedTitle text={pickTitle(locale, programme)} />
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {t("detail.lead", { count: programme.years.length })}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/programmes/${slug}`}
            className="rounded-md border border-primary/40 px-4 py-2 text-sm font-bold text-primary hover:bg-primary/5"
          >
            {t("detail.viewPublic")}
          </Link>
          <Link
            href={`/programmes/${slug}/curriculum`}
            className="rounded-md border border-line px-4 py-2 text-sm font-bold text-ink hover:bg-surface-alt"
          >
            {t("detail.viewDocument")}
          </Link>
        </div>
      </header>

      {/* Prompt 6 §2 — creation forms: stage, year, class, subject, book, prerequisite */}
      <div className="mb-6">
        <CurriculumForms
          programId={programme.id}
          durationYears={programme.durationYears}
          stages={programme.stages.map((s) => ({
            id: s.id,
            stageKey: s.stageKey,
            titleUr: s.titleUr,
            titleEn: s.titleEn,
          }))}
          years={years.map((y) => ({
            id: y!.year.id,
            yearNumber: y!.year.yearNumber,
            titleUr: y!.year.titleUr,
            titleEn: y!.year.titleEn,
            stageId: null,
            mappings: y!.mappings.map((m) => ({
              id: m.id,
              subjectId: "",
              subjectNameUr: m.subjectNameUr,
              subjectNameEn: m.subjectNameEn,
            })),
          }))}
          subjects={subjects.map((s) => ({ id: s.id, nameUr: s.nameUr, nameEn: s.nameEn }))}
          books={books.map((b) => ({ id: b.id, titleUr: b.titleUr, titleEn: b.titleEn }))}
        />
      </div>

      <div className="space-y-6">
        {years.map((y) =>
          y ? <YearEditor key={y.year.id} year={y.year} mappings={y.mappings} /> : null,
        )}
      </div>
    </div>
  );
}
