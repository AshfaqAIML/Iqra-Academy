import Link from "next/link";

/**
 * Catalogue cards — purely prop-driven (Prompt 4 §4: no hard-coded curriculum
 * data in frontend components; pages pass database rows).
 */

export function SubjectCard({
  subject,
  bookCount = 0,
  lessonCount = 0,
}: {
  subject: { slug: string; nameUr: string; nameEn: string; descriptionUr: string };
  bookCount?: number;
  lessonCount?: number;
}) {
  return (
    <Link
      href={`/subjects/${subject.slug}`}
      className="flex h-full flex-col rounded-lg border border-line bg-surface-raised p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-raised"
    >
      <h3 className="text-lg font-bold text-primary">{subject.nameUr}</h3>
      <p className="font-latin text-xs text-ink-muted">{subject.nameEn}</p>
      <p className="mt-2 flex-1 text-sm leading-7 text-ink-muted">{subject.descriptionUr}</p>
      <p className="mt-3 text-sm text-accent">
        {bookCount > 0 ? `${bookCount} کتابیں` : "کتابیات زیرِ تحقیق"}
        {lessonCount > 0 ? ` · ${lessonCount} اسباق` : ""}
      </p>
    </Link>
  );
}

export function BookCard({
  book,
}: {
  book: {
    slug: string;
    titleAr: string;
    titleUr: string;
    authorNameUr: string;
    descriptionUr: string;
    languageLabelUr: string;
    levelLabelUr?: string | null;
    eraLabelUr?: string | null;
    verified?: boolean;
  };
}) {
  return (
    <Link
      href={`/library/${book.slug}`}
      className="flex h-full flex-col rounded-lg border border-line bg-surface-raised p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-raised"
    >
      <p dir="rtl" lang="ar" className="font-arabic text-xl text-primary">
        {book.titleAr}
      </p>
      <p className="mt-1 text-base font-bold">{book.titleUr}</p>
      <p className="mt-0.5 text-sm text-ink-muted">{book.authorNameUr}</p>
      <p className="mt-2 flex-1 text-sm leading-7 text-ink-muted">{book.descriptionUr}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-surface-alt px-2.5 py-1">{book.languageLabelUr}</span>
        {book.levelLabelUr && (
          <span className="rounded-full bg-surface-alt px-2.5 py-1">{book.levelLabelUr}</span>
        )}
        {book.eraLabelUr && <span className="rounded-full bg-surface-alt px-2.5 py-1">{book.eraLabelUr}</span>}
        {book.verified && (
          <span className="rounded-full bg-success/10 px-2.5 py-1 text-success">معلومات تصدیق شدہ</span>
        )}
      </div>
    </Link>
  );
}
