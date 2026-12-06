import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getProgramme,
  listSubjects,
  selectorProgrammes,
  booksForSubjects,
  staticParams,
} from "@/server/queries/catalog";
import { SubjectCard } from "@/components/learn/Cards";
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
  const programme = await getProgramme(slug);
  const y = programme?.years.find((x) => x.yearNumber === Number(year));
  return {
    title: y ? `${programme?.titleUr} — ${y.titleUr}` : "تعلیمی سال",
    description: y?.focusUr ?? programme?.descriptionUr,
  };
}

export default async function YearPage({ params }: Props) {
  const { slug, year } = await params;
  const yearNumber = Number(year);
  const programme = await getProgramme(slug);
  const y = programme?.years.find((x) => x.yearNumber === yearNumber);
  if (!programme || !y) notFound();

  const [selectorData, subjects] = await Promise.all([
    selectorProgrammes(),
    listSubjects(),
  ]);
  const subjectMeta = new Map(subjects.map((s) => [s.id, s]));

  // catalogue books of this year's subjects (year-wise prescribed tables
  // arrive with the verified curriculum — Prompt 5)
  const yearBookList = await booksForSubjects(y.mappings.map((m) => m.subjectId));

  const prev = programme.years.find((x) => x.yearNumber === yearNumber - 1);
  const next = programme.years.find((x) => x.yearNumber === yearNumber + 1);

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
      </header>

      <div className="mb-6">
        <CourseSelector programmes={selectorData} programmeSlug={slug} yearOrder={yearNumber} />
      </div>

      {programme.structureStatusUr && (
        <Callout variant="important" title="نصابی ڈھانچے کی موجودہ حالت">
          {programme.structureStatusUr}
        </Callout>
      )}

      <section className="mt-8">
        <h2 className="mb-5 flex items-center gap-3 text-2xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-10" />
          اِس سال کے علوم
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {y.mappings.map((m) => {
            const meta = subjectMeta.get(m.subjectId);
            if (!meta) return null;
            return (
              <SubjectCard
                key={m.id}
                subject={m.subject}
                bookCount={meta._count.primaryBooks}
                lessonCount={meta._count.lessons}
              />
            );
          })}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="mb-5 flex items-center gap-3 text-2xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-10" />
          اِس سال کی متعلقہ نصابی کتابیں
        </h2>
        {yearBookList.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {yearBookList.map((b) => (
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
        ) : (
          <p className="rounded-lg border border-dashed border-line px-5 py-6 text-center text-ink-muted">
            اس سال کی کتابوں کی تفصیلی فہرست تصدیق شدہ نصاب کی تکمیل کے ساتھ شامل ہوگی۔
          </p>
        )}
      </section>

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
            اگلا سال: نصابی تکمیل کے مراحل میں
          </span>
        )}
      </nav>
    </div>
  );
}
