import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProgramme, getYearDetail, staticParams } from "@/server/queries/catalog";
import { YearEditor } from "@/components/admin/YearEditor";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const { programmeSlugs } = await staticParams();
  return programmeSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const programme = await getProgramme(slug);
  return {
    title: programme ? `نصابی انتظام — ${programme.titleUr}` : "نصابی انتظام",
  };
}

export default async function AdminProgrammeCurriculumPage({ params }: Props) {
  const { slug } = await params;
  const programme = await getProgramme(slug);
  if (!programme) notFound();

  const years = await Promise.all(
    programme.years.map(async (y) => {
      const detail = await getYearDetail(slug, y.yearNumber);
      return detail
        ? {
            year: {
              id: detail.year.id,
              yearNumber: detail.year.yearNumber,
              titleUr: detail.year.titleUr,
              objectivesUr: detail.year.objectivesUr,
              revisionUnitsUr: detail.year.revisionUnitsUr,
              examinationsUr: detail.year.examinationsUr,
              completionCriteriaUr: detail.year.completionCriteriaUr,
              totalLearningHours: detail.year.totalLearningHours,
            },
            mappings: detail.mappings.map((m) => ({
              id: m.id,
              subjectNameUr: m.subject.nameUr,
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

  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-5xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: "ہوم", href: "/" },
          { label: "انتظامی سیکشن", href: "/admin" },
          { label: "نصابی انتظام", href: "/admin/curriculum" },
          { label: programme.titleUr },
        ]}
      />

      <header className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-primary">{programme.titleUr}</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {programme.years.length} تعلیمی سال · مقاصد، کتابیں، اوقات، امتحانات اور تکمیلی
            معیار منتظم کیجیے۔
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/programmes/${slug}`}
            className="rounded-md border border-primary/40 px-4 py-2 text-sm font-bold text-primary hover:bg-primary/5"
          >
            عوامی صفحہ دیکھیں
          </Link>
          <Link
            href={`/programmes/${slug}/curriculum`}
            className="rounded-md border border-line px-4 py-2 text-sm font-bold text-ink hover:bg-surface-alt"
          >
            نصابی دستاویز
          </Link>
        </div>
      </header>

      <div className="space-y-6">
        {years.map((y) =>
          y ? <YearEditor key={y.year.id} year={y.year} mappings={y.mappings} /> : null,
        )}
      </div>
    </div>
  );
}
