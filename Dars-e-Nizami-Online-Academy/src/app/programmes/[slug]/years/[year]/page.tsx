import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PROGRAMMES, programmeBySlug, programmeYear } from "@/data/programmes";
import { subjectBySlug } from "@/data/subjects";
import { booksOfSubject } from "@/data/books";
import { SubjectCard } from "@/components/learn/Cards";
import { CourseSelector } from "@/components/learn/CourseSelector";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Callout } from "@/components/ui/Callout";

interface Props {
  params: Promise<{ slug: string; year: string }>;
}

export function generateStaticParams() {
  return PROGRAMMES.flatMap((p) =>
    p.years.map((y) => ({ slug: p.slug, year: String(y.order) })),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, year } = await params;
  const programme = programmeBySlug(slug);
  const y = programmeYear(slug, Number(year));
  return {
    title: y ? `${programme?.nameUr} — ${y.titleUr}` : "تعلیمی سال",
  };
}

export default async function YearPage({ params }: Props) {
  const { slug, year } = await params;
  const programme = programmeBySlug(slug);
  const yearOrder = Number(year);
  const y = programme ? programmeYear(slug, yearOrder) : undefined;
  if (!programme || !y) notFound();

  const subjects = y.subjectSlugs.map((s) => subjectBySlug(s)).filter((s) => s !== undefined);
  const prev = programmeYear(slug, yearOrder - 1);
  const next = programmeYear(slug, yearOrder + 1);

  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: "ہوم", href: "/" },
          { label: "نصاب", href: "/curricula" },
          { label: programme.nameUr, href: `/programmes/${programme.slug}` },
          { label: y.titleUr },
        ]}
      />

      <header className="mb-6">
        {y.stageUr && (
          <span className="rounded-full bg-accent/10 px-3 py-1 text-sm font-bold text-accent">
            {y.stageUr}
          </span>
        )}
        <h1 className="mt-3 text-3xl font-bold text-primary">
          {programme.nameUr} — {y.titleUr}
        </h1>
        <p className="mt-2 max-w-3xl text-base leading-8 text-ink-muted">
          <strong className="text-ink">سال کا نصابی مرکز: </strong>
          {y.focusUr}
        </p>
      </header>

      <div className="mb-6">
        <CourseSelector programmeSlug={programme.slug} yearOrder={yearOrder} />
      </div>

      <Callout variant="important" title="نصابی ڈھانچے کی موجودہ حالت">
        {programme.structureStatusUr}
      </Callout>

      <section className="mt-8">
        <h2 className="mb-5 flex items-center gap-3 text-2xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-10" />
          اِس سال کے علوم
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((s) => (
            <SubjectCard key={s.slug} subject={s} />
          ))}
        </div>
      </section>

      {/* Implemented lessons in this year's subjects */}
      <section className="mt-10">
        <h2 className="mb-5 flex items-center gap-3 text-2xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-10" />
          اِس سال کی نصابی کتابیں
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {y.subjectSlugs.flatMap((s) => booksOfSubject(s)).map((b, i, arr) => {
            if (arr.findIndex((x) => x.slug === b.slug) !== i) return null;
            return (
              <Link
                key={b.slug}
                href={`/library/${b.slug}`}
                className="rounded-lg border border-line bg-surface-raised p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-raised"
              >
                <p dir="rtl" lang="ar" className="font-arabic text-lg text-primary">
                  {b.titleAr}
                </p>
                <p className="mt-1 text-base font-bold">{b.titleUr}</p>
                <p className="mt-1 text-sm text-ink-muted">{b.authorUr}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <nav aria-label="سال کی گردش" className="mt-12 flex items-stretch justify-between gap-3">
        {prev ? (
          <Link
            href={`/programmes/${programme.slug}/years/${prev.order}`}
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
            href={`/programmes/${programme.slug}/years/${next.order}`}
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
