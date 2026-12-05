import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PROGRAMMES, programmeBySlug } from "@/data/programmes";
import { subjectBySlug } from "@/data/subjects";
import { booksOfSubject } from "@/data/books";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Callout } from "@/components/ui/Callout";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return PROGRAMMES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const programme = programmeBySlug(slug);
  return {
    title: programme?.nameUr ?? "نصابی پروگرام",
    description: programme?.descriptionUr,
  };
}

export default async function ProgrammePage({ params }: Props) {
  const { slug } = await params;
  const programme = programmeBySlug(slug);
  if (!programme) notFound();

  const subjectSlugs = [...new Set(programme.years.flatMap((y) => y.subjectSlugs))];
  const programmeBooks = [
    ...new Map(
      subjectSlugs.flatMap((s) => booksOfSubject(s)).map((b) => [b.slug, b]),
    ).values(),
  ];

  return (
    <div dir="rtl" lang="ur">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <Breadcrumbs
          items={[
            { label: "ہوم", href: "/" },
            { label: "نصاب", href: "/curricula" },
            { label: programme.nameUr },
          ]}
        />

        <header className="ornament-band rounded-lg border border-line bg-surface-raised p-6 shadow-card md:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-bold text-primary">
              {programme.durationYears} سالہ پروگرام
            </span>
            <span className="rounded-full border border-accent/50 px-3 py-1 text-xs text-accent">
              {programme.classificationLabelUr}
            </span>
          </div>
          <h1 className="mt-4 text-3xl font-bold text-primary">{programme.nameUr}</h1>
          <p className="font-latin text-sm text-ink-muted">{programme.nameEn}</p>
          <p className="mt-4 max-w-3xl text-base leading-8">{programme.descriptionUr}</p>
          <p className="mt-3 text-sm leading-7 text-ink-muted">
            <strong className="text-ink">مطلوبہ طالب علم: </strong>
            {programme.targetLearnerUr}
          </p>
          <Link
            href={`/programmes/${programme.slug}/years/1`}
            className="mt-6 inline-block rounded-md bg-accent px-6 py-2.5 text-base font-bold text-white hover:bg-accent-strong"
          >
            پہلے سال سے آغاز کیجیے
          </Link>
        </header>

        <Callout variant="important" title="نصابی ڈھانچے کی موجودہ حالت">
          {programme.structureStatusUr}
        </Callout>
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
              key={y.order}
              href={`/programmes/${programme.slug}/years/${y.order}`}
              className="rounded-lg border border-line bg-surface-raised p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-raised"
            >
              {y.stageUr && (
                <span className="rounded-full bg-accent/10 px-2.5 py-1 text-xs font-bold text-accent">
                  {y.stageUr}
                </span>
              )}
              <h3 className="mt-2 text-lg font-bold text-primary">{y.titleUr}</h3>
              <p className="mt-1.5 text-sm leading-7 text-ink-muted">{y.focusUr}</p>
              <p className="mt-3 text-xs text-ink-muted">{y.subjectSlugs.length} مضامین (مجوزہ)</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Subjects */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="mb-5 flex items-center gap-3 text-2xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-10" />
          شامل علوم (مجوزہ خاکہ)
        </h2>
        <div className="flex flex-wrap gap-2">
          {subjectSlugs.map((s) => {
            const subject = subjectBySlug(s);
            if (!subject) return null;
            return (
              <Link
                key={s}
                href={`/subjects/${s}`}
                className="rounded-full border border-line bg-surface-raised px-4 py-1.5 text-base text-ink transition-colors hover:border-primary/40 hover:text-primary"
              >
                {subject.nameUr}
              </Link>
            );
          })}
        </div>
      </section>

      {/* Prescribed books */}
      <section className="mx-auto max-w-6xl px-4 pb-14">
        <h2 className="mb-5 flex items-center gap-3 text-2xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-10" />
          نصابی کتابیں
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
                  <tr key={b.slug} className="border-t border-line/80 hover:bg-surface-alt/50">
                    <td className="px-4 py-2.5">
                      <Link href={`/library/${b.slug}`} className="font-bold text-primary hover:underline">
                        {b.titleUr}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5">{b.authorUr}</td>
                    <td className="px-4 py-2.5">
                      <Link href={`/subjects/${b.subjectSlug}`} className="hover:text-primary">
                        {subjectBySlug(b.subjectSlug)?.nameUr}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5">{b.levelUr}</td>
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
