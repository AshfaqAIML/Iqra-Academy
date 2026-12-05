import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SUBJECTS, subjectBySlug } from "@/data/subjects";
import { booksOfSubject } from "@/data/books";
import { PROGRAMMES } from "@/data/programmes";
import { LESSONS } from "@/data/lessons";
import { BookCard } from "@/components/learn/Cards";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return SUBJECTS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const subject = subjectBySlug(slug);
  return { title: subject?.nameUr ?? "علم", description: subject?.descriptionUr };
}

export default async function SubjectPage({ params }: Props) {
  const { slug } = await params;
  const subject = subjectBySlug(slug);
  if (!subject) notFound();

  const books = booksOfSubject(subject.slug);
  const lessons = LESSONS.filter((l) => books.some((b) => b.slug === l.bookSlug));

  // Programmes that include this subject (with years)
  const usedIn = PROGRAMMES.flatMap((p) =>
    p.years
      .filter((y) => y.subjectSlugs.includes(subject.slug))
      .map((y) => ({ programme: p, year: y })),
  ).slice(0, 8);

  return (
    <div dir="rtl" lang="ur" className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: "ہوم", href: "/" },
          { label: "علوم", href: "/subjects" },
          { label: subject.nameUr },
        ]}
      />

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">{subject.nameUr}</h1>
        <p className="font-latin mt-1 text-sm text-ink-muted">{subject.nameEn}</p>
        <p className="mt-3 max-w-3xl text-base leading-8">{subject.descriptionUr}</p>
      </header>

      {usedIn.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
            <span aria-hidden className="gold-rule inline-block w-8" />
            کن پروگراموں میں شامل ہے (مجوزہ خاکہ)
          </h2>
          <div className="flex flex-wrap gap-2">
            {usedIn.map(({ programme, year }) => (
              <Link
                key={`${programme.slug}-${year.order}`}
                href={`/programmes/${programme.slug}/years/${year.order}`}
                className="rounded-full border border-line bg-surface-raised px-4 py-1.5 text-sm text-ink transition-colors hover:border-primary/40 hover:text-primary"
              >
                {programme.nameUr} · {year.titleUr}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          نصابی کتابیں ({books.length})
        </h2>
        {books.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {books.map((b) => (
              <BookCard key={b.slug} book={b} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="اس علم کی کتابات زیرِ تحقیق ہیں"
            body="مکمل تصدیق شدہ کتابوں کی تفصیل نصابی مرحلے کے بعد شامل ہوگی — بغیر تصدیق کتاب شائع نہیں کی جاتی۔"
          />
        )}
      </section>

      <section>
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          دستیاب اسباق
        </h2>
        {lessons.length > 0 ? (
          <ul className="space-y-3">
            {lessons.map((l) => (
              <li key={l.slug}>
                <Link
                  href={`/read/${l.slug}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card hover:border-primary/40"
                >
                  <span className="text-base font-bold text-primary">{l.titleUr}</span>
                  <span className="text-sm text-ink-muted">
                    {l.readMinutes} منٹ · ڈیمانسٹریشن
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="اس علم میں ابھی کوئی سبق شائع نہیں"
            body="پہلا نصابی مرحلہ (Release 1) علمِ صرف کے اسباق سے شروع ہوگا۔"
            action={
              <Link href="/read/mizan-as-sarf-01" className="rounded-md bg-primary px-5 py-2 text-base text-on-primary">
                ڈیمو سبق دیکھیں — علمِ صرف
              </Link>
            }
          />
        )}
      </section>
    </div>
  );
}
