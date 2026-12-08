import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getYearDetail,
  listSubjects,
  selectorProgrammes,
  booksForSubjects,
  staticParams,
} from "@/server/queries/catalog";
import { CourseSelector } from "@/components/learn/CourseSelector";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Callout } from "@/components/ui/Callout";

interface Props {
  params: Promise<{ slug: string; year: string }>;
}

export async function generateStaticParams() {
  const { programmeYearParams } = await staticParams();
  return programmeYearParams;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, year } = await params;
  const detail = await getYearDetail(slug, Number(year));
  return {
    title: detail ? `${detail.programme.titleUr} — ${detail.year.titleUr}` : "تعلیمی سال",
    description: detail?.year.objectivesUr ?? detail?.programme.descriptionUr,
  };
}

export default async function YearPage({ params }: Props) {
  const { slug, year } = await params;
  const yearNumber = Number(year);
  const detail = await getYearDetail(slug, yearNumber);
  if (!detail) notFound();
  const { programme, year: y, mappings } = detail;

  const [selectorData, subjects] = await Promise.all([
    selectorProgrammes(),
    listSubjects(),
  ]);
  void subjects;

  const prev = programme.years.find((x) => x.yearNumber === yearNumber - 1);
  const next = programme.years.find((x) => x.yearNumber === yearNumber + 1);

  const hasMappedBooks = mappings.some((m) => m.bookMappings.length > 0);
  const totalHours =
    y.totalLearningHours ?? mappings.reduce((n, m) => n + (m.learningHours ?? 0), 0);

  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: "ہوم", href: "/" },
          { label: "نصاب", href: "/curricula" },
          { label: programme.titleUr, href: `/programmes/${slug}` },
          { label: y.titleUr },
        ]}
      />

      <header className="mb-6">
        {y.stage && (
          <span className="rounded-full bg-accent/10 px-3 py-1 text-sm font-bold text-accent">
            {y.stage.titleUr}
          </span>
        )}
        <h1 className="mt-3 text-3xl font-bold text-primary">
          {programme.titleUr} — {y.titleUr}
        </h1>
        {y.focusUr && (
          <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">
            <strong className="text-ink">سال کا نصابی مرکز: </strong>
            {y.focusUr}
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <span className="rounded-full bg-primary/10 px-3 py-1 font-bold text-primary tabular-nums">
            {totalHours} تعلیمی گھنٹے
          </span>
          <span className="rounded-full bg-surface-alt px-3 py-1">{mappings.length} مضامین</span>
          <Link
            href={`/programmes/${slug}/curriculum`}
            className="rounded-full border border-accent/50 px-3 py-1 text-accent hover:bg-accent/5"
          >
            مکمل نصابی دستاویز دیکھیں
          </Link>
        </div>
      </header>

      <div className="mb-6">
        <CourseSelector programmes={selectorData} programmeSlug={slug} yearOrder={yearNumber} />
      </div>

      {/* Year objectives */}
      {y.objectivesUr && (
        <section className="mb-8 rounded-lg border border-primary/25 bg-primary/5 px-5 py-4">
          <h2 className="mb-2 text-lg font-bold text-primary">سالانہ تعلیمی مقاصد</h2>
          <p className="text-base leading-9">{y.objectivesUr}</p>
        </section>
      )}

      {programme.structureStatusUr && (
        <Callout variant="important" title="نصابی ڈھانچے کی موجودہ حالت">
          {programme.structureStatusUr}
        </Callout>
      )}

      {/* Subject mappings with per-subject detail */}
      <section className="mt-8">
        <h2 className="mb-5 flex items-center gap-3 text-2xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-10" />
          اِس سال کے علوم — مقاصد، کتابیں اور اوقات
        </h2>
        <div className="space-y-4">
          {mappings.map((m) => (
            <article
              key={m.id}
              className="rounded-lg border border-line bg-surface-raised p-5 shadow-card"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-primary">
                  <Link href={`/subjects/${m.subject.slug}`} className="hover:underline">
                    {m.subject.nameUr}
                  </Link>
                </h3>
                <span className="rounded-full bg-surface-alt px-3 py-0.5 text-sm tabular-nums">
                  {m.learningHours ?? "—"} گھنٹے
                </span>
              </div>
              {m.objectivesUr && (
                <p className="mt-2 text-base leading-8 text-ink-muted">{m.objectivesUr}</p>
              )}
              {m.bookMappings.length > 0 && (
                <div className="mt-3">
                  <h4 className="text-sm font-bold text-ink">مقررہ کتابیں:</h4>
                  <ul className="mt-1.5 space-y-1">
                    {m.bookMappings.map((b) => (
                      <li key={b.id} className="text-sm leading-7">
                        ←{" "}
                        <Link
                          href={`/library/${b.book.slug}`}
                          className="font-bold text-accent hover:underline"
                        >
                          {b.book.titleUr}
                        </Link>
                        {" — "}
                        {b.book.author.nameUr}
                        {b.objectivesUr ? ` · ${b.objectivesUr}` : ""}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {m.prerequisites.length > 0 && (
                <p className="mt-2 text-sm leading-7 text-ink-muted">
                  <strong className="text-ink">پیش نصابی شرط: </strong>
                  {m.prerequisites
                    .map((p) => p.prerequisiteMapping.subject.nameUr)
                    .join(" + ")}
                </p>
              )}
              {m.assessmentRequirementsUr && (
                <p className="mt-2 text-sm leading-7 text-ink-muted">
                  <strong className="text-ink">جانچ: </strong>
                  {m.assessmentRequirementsUr}
                </p>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* Fallback catalogue books when the year has no mapped book list */}
      {!hasMappedBooks && (
        <section className="mt-10">
          <h2 className="mb-5 flex items-center gap-3 text-2xl font-bold text-primary">
            <span aria-hidden className="gold-rule inline-block w-10" />
            اِس سال کی متعلقہ نصابی کتابیں
          </h2>
          <YearBookList mappingSubjectIds={mappings.map((m) => m.subjectId)} />
        </section>
      )}

      {/* Revision + exams + completion */}
      {(y.revisionUnitsUr || y.examinationsUr || y.completionCriteriaUr) && (
        <section className="mt-10 grid gap-4 md:grid-cols-3">
          {y.revisionUnitsUr && (
            <div className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
              <h2 className="text-base font-bold text-primary">مراجعہ یونٹ</h2>
              <p className="mt-2 text-sm leading-7 text-ink-muted">{y.revisionUnitsUr}</p>
            </div>
          )}
          {y.examinationsUr && (
            <div className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
              <h2 className="text-base font-bold text-primary">داخلی و سالانہ امتحانات</h2>
              <p className="mt-2 text-sm leading-7 text-ink-muted">{y.examinationsUr}</p>
            </div>
          )}
          {y.completionCriteriaUr && (
            <div className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
              <h2 className="text-base font-bold text-primary">تکمیلی معیار</h2>
              <p className="mt-2 text-sm leading-7 text-ink-muted">{y.completionCriteriaUr}</p>
            </div>
          )}
        </section>
      )}

      <nav aria-label="سال کی گردش" className="mt-12 flex items-stretch justify-between gap-3">
        {prev ? (
          <Link
            href={`/programmes/${slug}/years/${prev.yearNumber}`}
            className="flex-1 rounded-lg border border-line bg-surface-raised px-5 py-4 hover:border-primary/40"
          >
            <span className="text-sm text-ink-muted">→ پچھلا سال</span>
            <span className="mt-1 block font-bold text-primary">{prev.titleUr}</span>
          </Link>
        ) : (
          <span className="flex-1" aria-hidden />
        )}
        {next ? (
          <Link
            href={`/programmes/${slug}/years/${next.yearNumber}`}
            className="flex-1 rounded-lg border border-primary/40 bg-primary/5 px-5 py-4 text-end hover:bg-primary/10"
          >
            <span className="text-sm text-ink-muted">اگلا سال ←</span>
            <span className="mt-1 block font-bold text-primary">{next.titleUr}</span>
          </Link>
        ) : (
          <span className="flex-1 rounded-lg border border-dashed border-line px-5 py-4 text-end text-sm text-ink-muted">
            یہ آخری سال ہے — تکمیل کے بعد نصابی سلسلہ مکمل ہوتا ہے
          </span>
        )}
      </nav>
    </div>
  );
}

/** Fallback catalogue book list for years without mapped book lists. */
async function YearBookList({ mappingSubjectIds }: { mappingSubjectIds: string[] }) {
  const books = await booksForSubjects(mappingSubjectIds);
  if (books.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-line px-5 py-6 text-center text-ink-muted">
        اس سال کی کتابوں کی تفصیلی فہرست تصدیق شدہ نصاب کی تکمیل کے ساتھ شامل ہوگی۔
      </p>
    );
  }
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {books.map((b) => (
        <Link
          key={b.id}
          href={`/library/${b.slug}`}
          className="rounded-lg border border-line bg-surface-raised p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-raised"
        >
          <p dir="rtl" lang="ar" className="font-arabic text-lg text-primary">
            {b.titleAr}
          </p>
          <p className="mt-1 text-base font-bold">{b.titleUr}</p>
          <p className="mt-1 text-sm text-ink-muted">{b.author.nameUr}</p>
        </Link>
      ))}
    </div>
  );
}
