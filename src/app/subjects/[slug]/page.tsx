import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSubject, programmeSlug, staticParams } from "@/server/queries/catalog";
import { BookCard } from "@/components/learn/Cards";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const { subjectSlugs } = await staticParams();
  return subjectSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const subject = await getSubject(slug);
  return { title: subject?.nameUr ?? "علم", description: subject?.descriptionUr };
}

export default async function SubjectPage({ params }: Props) {
  const { slug } = await params;
  const subject = await getSubject(slug);
  if (!subject) notFound();

  const usedIn = subject.programMappings
    .filter((m) => m.academicYear)
    .map((m) => ({
      programmeSlug: programmeSlug(
        m.academicYear.program.familyKey,
        m.academicYear.program.variantKey,
      ),
      programmeTitleUr: m.academicYear.program.titleUr,
      yearNumber: m.academicYear.yearNumber,
      yearTitleUr: m.academicYear.titleUr,
    }))
    .slice(0, 12);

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
        {subject.nameAr && (
          <p dir="rtl" lang="ar" className="font-arabic mt-1 text-lg text-ink-muted">
            {subject.nameAr}
          </p>
        )}
        <p className="mt-3 max-w-3xl text-base leading-8">{subject.descriptionUr}</p>
      </header>

      {usedIn.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
            <span aria-hidden className="gold-rule inline-block w-8" />
            کن پروگراموں میں شامل ہے (مجوزہ خاکہ)
          </h2>
          <div className="flex flex-wrap gap-2">
            {usedIn.map((u) => (
              <Link
                key={`${u.programmeSlug}-${u.yearNumber}`}
                href={`/programmes/${u.programmeSlug}/years/${u.yearNumber}`}
                className="rounded-full border border-line bg-surface-raised px-4 py-1.5 text-sm text-ink transition-colors hover:border-primary/40 hover:text-primary"
              >
                {u.programmeTitleUr} · {u.yearTitleUr}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-primary">
          <span aria-hidden className="gold-rule inline-block w-8" />
          نصابی کتابیں ({subject.primaryBooks.length})
        </h2>
        {subject.primaryBooks.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {subject.primaryBooks.map((b) => (
              <BookCard
                key={b.id}
                book={{
                  slug: b.slug,
                  titleAr: b.titleAr,
                  titleUr: b.titleUr,
                  authorNameUr: b.author.nameUr,
                  descriptionUr: b.descriptionUr,
                  languageLabelUr:
                    b.originalLanguage === "ARABIC" ? "عربی" : b.originalLanguage === "PERSIAN" ? "فارسی" : "اردو",
                  levelLabelUr: b.academicImportanceUr,
                  eraLabelUr: b.historicalPeriodUr,
                  verified: b.verificationStatus === "VERIFIED",
                }}
              />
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
          دستیاب اسباق ({subject.lessons.length})
        </h2>
        {subject.lessons.length > 0 ? (
          <ul className="space-y-3">
            {subject.lessons.map((l) => (
              <li key={l.id}>
                <Link
                  href={`/read/${l.uniqueLessonCode}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card hover:border-primary/40"
                >
                  <span className="text-base font-bold text-primary">{l.titleUr}</span>
                  <span className="text-sm text-ink-muted">
                    {l.book.titleUr} · {l.estimatedDurationMinutes} منٹ
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="اس علم میں ابھی کوئی سبق شائع نہیں"
            body="مکمل اسباق علمی و لسانی جائزے کے بعد مرحلہ وار شائع ہوتے ہیں — بغیر جائزہ کوئی سبق مکمل نہیں سمجھا جاتا۔"
            action={
              <Link
                href="/read/SARF-MZ-CH01-L01"
                className="rounded-md bg-primary px-5 py-2 text-base text-on-primary"
              >
                پہلا شائع شدہ سبق دیکھیں — علمِ صرف
              </Link>
            }
          />
        )}
      </section>
    </div>
  );
}
