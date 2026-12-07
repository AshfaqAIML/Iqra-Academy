import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getProgramme,
  getProgrammeValidation,
  booksForSubjects,
  staticParams,
} from "@/server/queries/catalog";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Callout } from "@/components/ui/Callout";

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
  if (!programme) return { title: "پروگرام موجود نہیں" };
  return { title: programme.titleUr, description: programme.descriptionUr };
}

export default async function ProgrammePage({ params }: Props) {
  const { slug } = await params;
  const programme = await getProgramme(slug);
  if (!programme) notFound();

  const subjectIds = [
    ...new Set(programme.years.flatMap((y) => y.mappings.map((m) => m.subjectId))),
  ];

  // Catalogue books of the subjects this programme teaches (the detailed
  // year-by-year prescribed-book tables arrive with the verified curriculum).
  const programmeBooks = subjectIds.length ? await booksForSubjects(subjectIds) : [];
  const validation = await getProgrammeValidation(slug);
  const activeVersion = validation?.versions.find((v) => v.status === "ACTIVE");
  const authority = activeVersion?.authority;

  return (
    <div dir="rtl" lang="ur">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <Breadcrumbs
          items={[
            { label: "ہوم", href: "/" },
            { label: "نصاب", href: "/curricula" },
            { label: programme.titleUr },
          ]}
        />

        <header className="ornament-band rounded-lg border border-line bg-surface-raised p-6 shadow-card md:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-bold text-primary">
              {programme.durationYears} سالہ پروگرام
            </span>
            {programme.recognitionStatusUr && (
              <span className="rounded-full border border-accent/50 px-3 py-1 text-xs text-accent">
                {programme.recognitionStatusUr}
              </span>
            )}
            {programme.academicLevelUr && (
              <span className="rounded-full border border-line px-3 py-1 text-xs text-ink-muted">
                {programme.academicLevelUr}
              </span>
            )}
          </div>
          <h1 className="mt-4 text-3xl font-bold text-primary">{programme.titleUr}</h1>
          <p className="font-latin text-sm text-ink-muted">{programme.titleEn}</p>
          <p className="mt-4 max-w-3xl text-base leading-8">{programme.descriptionUr}</p>
          {programme.targetLearnerUr && (
            <p className="mt-3 text-sm leading-7 text-ink-muted">
              <strong className="text-ink">مطلوبہ طالب علم: </strong>
              {programme.targetLearnerUr}
            </p>
          )}
          <Link
            href={`/programmes/${slug}/years/1`}
            className="mt-6 inline-block rounded-md bg-accent px-6 py-2.5 text-base font-bold text-white hover:bg-accent-strong"
          >
            پہلے سال سے آغاز کیجیے
          </Link>
        </header>

        {programme.structureStatusUr && (
          <Callout variant="important" title="نصابی ڈھانچے کی موجودہ حالت">
            {programme.structureStatusUr}
          </Callout>
        )}

        {/* Prompt 5 — entry, depth, completion + source validation card */}
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {programme.entryRequirementsUr && (
            <section className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
              <h2 className="text-base font-bold text-primary">شرائطِ داخلہ</h2>
              <p className="mt-2 text-sm leading-7 text-ink-muted">{programme.entryRequirementsUr}</p>
            </section>
          )}
          {programme.depthOfStudyUr && (
            <section className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
              <h2 className="text-base font-bold text-primary">مطالعے کی گہرائی اور حدود</h2>
              <p className="mt-2 text-sm leading-7 text-ink-muted">{programme.depthOfStudyUr}</p>
            </section>
          )}
          {programme.completionRequirementsUr && (
            <section className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
              <h2 className="text-base font-bold text-primary">تکمیلی تقاضے</h2>
              <p className="mt-2 text-sm leading-7 text-ink-muted">{programme.completionRequirementsUr}</p>
            </section>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href={`/programmes/${slug}/curriculum`}
            className="rounded-md bg-accent px-5 py-2 text-base font-bold text-white hover:bg-accent-strong"
          >
            مکمل نصابی دستاویز دیکھیں
          </Link>
          <Link
            href="/curricula/compare"
            className="rounded-md border border-primary/40 px-5 py-2 text-base font-bold text-primary hover:bg-primary/5"
          >
            تمام پروگراموں کا موازنہ
          </Link>
        </div>

        {/* Source validation record */}
        {authority && (
          <section className="mt-8 rounded-lg border border-line bg-surface-alt/60 px-5 py-4">
            <h2 className="text-base font-bold text-primary">
              نصاب کا ماخذ و تصدیق
            </h2>
            <dl className="mt-2 grid gap-2 text-sm leading-7 md:grid-cols-2">
              <div>
                <dt className="font-bold text-ink">نصابی نوعیت:</dt>
                <dd className="text-ink-muted">
                  {authority.authorityType === "INSTITUTIONAL"
                    ? "ادارہ جاتی تصدیق شدہ نصاب"
                    : "اکیڈمی کا مرتب کردہ نقشہ"}
                </dd>
              </div>
              <div>
                <dt className="font-bold text-ink">تصدیقی حالت:</dt>
                <dd className="text-ink-muted">
                  {authority.verificationStatus === "VERIFIED"
                    ? "تصدیق شدہ"
                    : authority.verificationStatus === "RESEARCHING"
                      ? "تحقیق جاری"
                      : "زیرِ جائزہ"}
                </dd>
              </div>
              {authority.sourcePublicationUr && (
                <div className="md:col-span-2">
                  <dt className="font-bold text-ink">سورس دستاویز:</dt>
                  <dd className="text-ink-muted">{authority.sourcePublicationUr}</dd>
                </div>
              )}
              {authority.evidenceUr && (
                <div className="md:col-span-2">
                  <dt className="font-bold text-ink">وضاحت:</dt>
                  <dd className="text-ink-muted">{authority.evidenceUr}</dd>
                </div>
              )}
              {authority.sourceUrl && (
                <div className="md:col-span-2">
                  <dt className="font-bold text-ink">ماخذ:</dt>
                  <dd>
                    <a
                      href={authority.sourceUrl}
                      dir="ltr"
                      className="font-latin break-all text-accent hover:underline"
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {authority.sourceUrl}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
            {activeVersion?.notesUr && (
              <p className="mt-2 text-xs leading-6 text-ink-muted">{activeVersion.notesUr}</p>
            )}
          </section>
        )}
      </div>

      {/* Year selection */}
      <section className="mx-auto max-w-6xl px-4 pb-4">
        <h2 className="mb-5 flex items-center gap-3 text-2xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-10" />
          تعلیمی سال کا انتخاب
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {programme.years.map((y) => (
            <Link
              key={y.id}
              href={`/programmes/${slug}/years/${y.yearNumber}`}
              className="rounded-lg border border-line bg-surface-raised p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-raised"
            >
              {y.stage && (
                <span className="rounded-full bg-accent/10 px-2.5 py-1 text-xs font-bold text-accent">
                  {y.stage.titleUr}
                </span>
              )}
              <h3 className="mt-2 text-lg font-bold text-primary">{y.titleUr}</h3>
              {y.focusUr && <p className="mt-1.5 text-sm leading-7 text-ink-muted">{y.focusUr}</p>}
              <p className="mt-3 text-xs text-ink-muted">
                {y.mappings.length} مضامین (مجوزہ)
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Programme stages (fifteen-year family) */}
      {programme.stages.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-10">
          <h2 className="mb-5 flex items-center gap-3 text-2xl font-bold text-primary">
            <span aria-hidden className="gold-rule inline-block w-10" />
            تعلیمی مراحل
          </h2>
          <ol className="flex flex-wrap gap-3">
            {programme.stages.map((s) => (
              <li
                key={s.id}
                className="rounded-lg border border-line bg-surface-raised px-5 py-3 text-base font-bold text-ink shadow-card"
              >
                {s.titleUr}
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Subjects */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="mb-5 flex items-center gap-3 text-2xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-10" />
          شامل علوم (مجوزہ خاکہ)
        </h2>
        <div className="flex flex-wrap gap-2">
          {[...new Map(programme.years.flatMap((y) => y.mappings.map((m) => m.subject)).map((s) => [s.id, s])).values()].map((s) => (
            <Link
              key={s.id}
              href={`/subjects/${s.slug}`}
              className="rounded-full border border-line bg-surface-raised px-4 py-1.5 text-base text-ink transition-colors hover:border-primary/40 hover:text-primary"
            >
              {s.nameUr}
            </Link>
          ))}
        </div>
      </section>

      {/* Catalogue books of these subjects */}
      <section className="mx-auto max-w-6xl px-4 pb-14">
        <h2 className="mb-5 flex items-center gap-3 text-2xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-10" />
          متعلقہ نصابی کتابیں
        </h2>
        {programmeBooks.length > 0 ? (
          <div className="overflow-x-auto rounded-lg border border-line bg-surface-raised shadow-card">
            <table className="w-full min-w-[36rem] text-base">
              <thead className="bg-surface-alt">
                <tr>
                  <th scope="col" className="px-4 py-2.5 text-start font-bold">کتاب</th>
                  <th scope="col" className="px-4 py-2.5 text-start font-bold">مصنف</th>
                  <th scope="col" className="px-4 py-2.5 text-start font-bold">علم</th>
                  <th scope="col" className="px-4 py-2.5 text-start font-bold">درجہ</th>
                </tr>
              </thead>
              <tbody>
                {programmeBooks.map((b) => (
                  <tr key={b.id} className="border-t border-line/80 hover:bg-surface-alt/50">
                    <td className="px-4 py-2.5">
                      <Link href={`/library/${b.slug}`} className="font-bold text-primary hover:underline">
                        {b.titleUr}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5">{b.author.nameUr}</td>
                    <td className="px-4 py-2.5">
                      <Link href={`/subjects/${b.subject.slug}`} className="hover:text-primary">
                        {b.subject.nameUr}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5">{b.academicImportanceUr}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-line px-5 py-6 text-center text-ink-muted">
            اس پروگرام کی کتابوں کی تفصیلی فہرست تصدیق شدہ نصاب کی تکمیل کے ساتھ شامل ہوگی۔
          </p>
        )}
      </section>
    </div>
  );
}
