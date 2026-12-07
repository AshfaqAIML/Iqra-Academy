import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getProgramme,
  getProgrammeValidation,
  getYearDetail,
  staticParams,
} from "@/server/queries/catalog";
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
  if (!programme) return { title: "نصابی دستاویز موجود نہیں" };
  return {
    title: `${programme.titleUr} — مکمل نصابی دستاویز`,
    description: `${programme.titleUr} کے تمام ${programme.years.length} سال: مقاصد، علوم، مقررہ کتابیں، اوقات، مراجعہ، امتحانات اور تکمیلی معیار۔`,
  };
}

export default async function ProgrammeCurriculumPage({ params }: Props) {
  const { slug } = await params;
  const programme = await getProgramme(slug);
  if (!programme) notFound();
  const validation = await getProgrammeValidation(slug);
  const authority = validation?.versions.find((v) => v.status === "ACTIVE")?.authority;

  // full detail for every year (objectives, mappings with books and prereqs)
  const years = await Promise.all(
    programme.years.map(async (y) => ({
      detail: await getYearDetail(slug, y.yearNumber),
      meta: y,
    })),
  );

  return (
    <div dir="rtl" lang="ur">
      <div className="mx-auto max-w-5xl px-4 py-10">
        <Breadcrumbs
          items={[
            { label: "ہوم", href: "/" },
            { label: "نصاب", href: "/curricula" },
            { label: programme.titleUr, href: `/programmes/${slug}` },
            { label: "نصابی دستاویز" },
          ]}
        />

        <header className="ornament-band mb-8 rounded-lg border border-line bg-surface-raised p-6 shadow-card md:p-8">
          <p className="text-sm font-bold text-accent">مکمل نصابی دستاویز — مجوزہ نقشہ</p>
          <h1 className="mt-2 text-3xl font-bold text-primary">{programme.titleUr}</h1>
          <p className="font-latin mt-1 text-sm text-ink-muted">{programme.titleEn}</p>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <span className="rounded-full bg-primary/10 px-3 py-1 font-bold text-primary">
              {programme.durationYears} سال · {programme.years.length} تعلیمی سال
            </span>
            {programme.recognitionStatusUr && (
              <span className="rounded-full border border-accent/50 px-3 py-1 text-accent">
                {programme.recognitionStatusUr}
              </span>
            )}
          </div>
          {programme.depthOfStudyUr && (
            <p className="mt-4 max-w-3xl text-base leading-8">{programme.depthOfStudyUr}</p>
          )}
        </header>

        {programme.entryRequirementsUr && (
          <section className="mb-6 rounded-lg border border-primary/25 bg-primary/5 px-5 py-4">
            <h2 className="text-lg font-bold text-primary">شرائطِ داخلہ</h2>
            <p className="mt-1 text-base leading-8">{programme.entryRequirementsUr}</p>
          </section>
        )}

        {programme.stages.length > 0 && (
          <section className="mb-8">
            <h2 className="mb-3 text-xl font-bold text-primary">تعلیمی مراحل</h2>
            <ol className="flex flex-wrap gap-2">
              {programme.stages.map((s) => (
                <li
                  key={s.id}
                  className="rounded-full border border-line bg-surface-raised px-4 py-1.5 text-sm font-bold text-ink shadow-card"
                >
                  {s.titleUr}
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Years — the full curriculum document */}
        <div className="space-y-8">
          {years.map(({ detail, meta }) => {
            if (!detail) return null;
            const { year, mappings } = detail;
            const totalHours =
              year.totalLearningHours ?? mappings.reduce((n, m) => n + (m.learningHours ?? 0), 0);
            return (
              <article
                key={meta.id}
                id={`year-${meta.yearNumber}`}
                className="rounded-lg border border-line bg-surface-raised p-6 shadow-card"
              >
                <header className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-line/70 pb-4">
                  <h2 className="text-2xl font-bold text-primary">
                    {meta.yearNumber}۔ {year.titleUr}
                    {year.stage && (
                      <span className="ms-2 rounded-full bg-accent/10 px-3 py-1 align-middle text-xs font-bold text-accent">
                        {year.stage.titleUr}
                      </span>
                    )}
                  </h2>
                  <span className="text-sm tabular-nums text-ink-muted">
                    {totalHours} گھنٹے · {mappings.length} مضامین
                  </span>
                </header>

                {year.objectivesUr && (
                  <p className="mb-4 text-base leading-9">
                    <strong className="text-primary">سالانہ مقاصد: </strong>
                    {year.objectivesUr}
                  </p>
                )}

                <div className="overflow-x-auto rounded-lg border border-line">
                  <table className="w-full min-w-[36rem] text-sm">
                    <caption className="sr-only">
                      {year.titleUr} کے علوم، مقاصد، کتابیں اور اوقات
                    </caption>
                    <thead className="bg-surface-alt">
                      <tr>
                        <th scope="col" className="px-3 py-2 text-start font-bold">علم</th>
                        <th scope="col" className="px-3 py-2 text-start font-bold">مقاصد</th>
                        <th scope="col" className="px-3 py-2 text-start font-bold">مقررہ کتابیں</th>
                        <th scope="col" className="px-3 py-2 text-start font-bold">گھنٹے</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mappings.map((m) => (
                        <tr key={m.id} className="border-t border-line/80 align-top">
                          <td className="px-3 py-2.5 font-bold text-primary">
                            {m.subject.nameUr}
                            {m.prerequisites.length > 0 && (
                              <span className="mt-1 block text-xs font-normal text-ink-muted">
                                پیش نصابی:{" "}
                                {m.prerequisites
                                  .map((p) => p.prerequisiteMapping.subject.nameUr)
                                  .join(" + ")}
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 leading-7">
                            {m.objectivesUr ?? "—"}
                            {m.assessmentRequirementsUr && (
                              <span className="mt-1 block text-xs text-ink-muted">
                                جانچ: {m.assessmentRequirementsUr}
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 leading-7">
                            {m.bookMappings.length > 0 ? (
                              <ul className="space-y-1">
                                {m.bookMappings.map((b) => (
                                  <li key={b.id}>
                                    ←{" "}
                                    <Link
                                      href={`/library/${b.book.slug}`}
                                      className="font-bold text-accent hover:underline"
                                    >
                                      {b.book.titleUr}
                                    </Link>
                                    {b.objectivesUr ? ` (${b.objectivesUr})` : ""}
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              "—"
                            )}
                          </td>
                          <td className="px-3 py-2.5 tabular-nums">{m.learningHours ?? "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 grid gap-3 text-sm leading-7 md:grid-cols-3">
                  {year.revisionUnitsUr && (
                    <p className="rounded-md bg-surface-alt/60 px-3 py-2">
                      <strong className="text-ink">مراجعہ: </strong>
                      {year.revisionUnitsUr}
                    </p>
                  )}
                  {year.examinationsUr && (
                    <p className="rounded-md bg-surface-alt/60 px-3 py-2">
                      <strong className="text-ink">امتحانات: </strong>
                      {year.examinationsUr}
                    </p>
                  )}
                  {year.completionCriteriaUr && (
                    <p className="rounded-md bg-surface-alt/60 px-3 py-2">
                      <strong className="text-ink">تکمیل: </strong>
                      {year.completionCriteriaUr}
                    </p>
                  )}
                </div>

                <p className="mt-4 text-sm">
                  <Link
                    href={`/programmes/${slug}/years/${meta.yearNumber}`}
                    className="font-bold text-accent hover:underline"
                  >
                    اس سال کا مکمل صفحہ دیکھیں →
                  </Link>
                </p>
              </article>
            );
          })}
        </div>

        {programme.completionRequirementsUr && (
          <section className="mt-8 rounded-lg border border-primary/25 bg-primary/5 px-5 py-4">
            <h2 className="text-lg font-bold text-primary">تکمیلی تقاضے</h2>
            <p className="mt-1 text-base leading-8">{programme.completionRequirementsUr}</p>
          </section>
        )}

        {authority && (
          <section className="mt-6 rounded-lg border border-line bg-surface-alt/60 px-5 py-4 text-sm leading-7">
            <h2 className="text-base font-bold text-primary">نصاب کا ماخذ و تصدیق</h2>
            <p className="mt-1 text-ink-muted">
              {authority.authorityType === "INSTITUTIONAL"
                ? "ادارہ جاتی تصدیق شدہ نصاب"
                : "اکیڈمی کا مرتب کردہ نقشہ"}{" "}
              —{" "}
              {authority.verificationStatus === "VERIFIED"
                ? "تصدیق شدہ"
                : authority.verificationStatus === "RESEARCHING"
                  ? "تحقیق جاری"
                  : "زیرِ جائزہ"}
              {authority.sourcePublicationUr ? ` · ${authority.sourcePublicationUr}` : ""}
            </p>
            {authority.evidenceUr && (
              <p className="mt-1 text-xs leading-6 text-ink-muted">{authority.evidenceUr}</p>
            )}
          </section>
        )}

        <p className="mt-6 text-xs leading-6 text-ink-muted">
          یہ دستاویز اکیڈمی کے نظام سے متعین ہو کر بنائی جاتی ہے — حتمی جائزے کے بعد درجہ بدل
          سکتا ہے، مگر بغیر جائزہ کوئی سال «مکمل» نہیں کہلاتا۔
        </p>
      </div>
    </div>
  );
}
