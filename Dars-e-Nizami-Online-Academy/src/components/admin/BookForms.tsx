"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Book management forms (Prompt 6 §3): create a book (full record), add a
 * chapter, configure an edition — through the real admin APIs.
 */

export interface BookFormAuthor {
  id: string;
  nameUr: string;
}
export interface BookFormSubject {
  id: string;
  nameUr: string;
}
export interface BookFormBook {
  id: string;
  titleUr: string;
}

type Tab = "book" | "chapter" | "edition";

const TABS: { key: Tab; label: string }[] = [
  { key: "book", label: "نئی کتاب" },
  { key: "chapter", label: "نیا باب" },
  { key: "edition", label: "ایڈیشن" },
];

export function BookForms({
  authors,
  subjects,
  books,
}: {
  authors: BookFormAuthor[];
  subjects: BookFormSubject[];
  books: BookFormBook[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("book");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [book, setBook] = useState({
    slug: "",
    titleAr: "",
    titleUr: "",
    titleEn: "",
    authorId: "",
    subjectId: "",
    historicalPeriodUr: "",
    descriptionUr: "",
    originalLanguage: "ARABIC",
    copyrightStatus: "PUBLIC_DOMAIN",
    academicImportanceUr: "",
    verificationNoteUr: "",
  });
  const [chapter, setChapter] = useState({
    bookId: "",
    orderIndex: 1,
    titleUr: "",
    titleAr: "",
  });
  const [edition, setEdition] = useState({
    bookId: "",
    editionLabel: "",
    yearPublishedGregorian: "",
    yearPublishedHijri: "",
    volumeCount: 1,
    editionNotesUr: "",
    sourceReferenceUr: "",
    licenseStatus: "RESEARCHING",
  });

  const call = async (url: string, method: string, body: unknown, message: string) => {
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.errorUr ?? data.error ?? "محفوظ نہیں ہوا");
        return;
      }
      setSuccess(message);
      router.refresh();
    } catch {
      setError("رابطہ ناکام رہا");
    } finally {
      setBusy(false);
    }
  };

  const input =
    "w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none";
  const label = "block text-sm font-bold";

  return (
    <section className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
      <h2 className="text-lg font-bold text-primary">کتبوں کا انتظام</h2>
      <div className="mt-3 flex flex-wrap gap-2" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-full px-4 py-1.5 text-sm font-bold ${
              tab === t.key ? "bg-primary text-on-primary" : "bg-surface-alt text-ink hover:bg-primary/10"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="mt-3 rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}
      {success && (
        <p className="mt-3 rounded-md bg-success/10 px-3 py-2 text-sm font-bold text-success">
          ✓ {success}
        </p>
      )}

      {tab === "book" && (
        <form
          className="mt-4 grid gap-3 md:grid-cols-3"
          onSubmit={(e) => {
            e.preventDefault();
            call(
              "/api/admin/books",
              "POST",
              {
                ...book,
                titleEn: book.titleEn || undefined,
                historicalPeriodUr: book.historicalPeriodUr || undefined,
                academicImportanceUr: book.academicImportanceUr || undefined,
                verificationNoteUr: book.verificationNoteUr || undefined,
              },
              "نئی کتاب محفوظ ہو گئی",
            );
          }}
        >
          <label className="space-y-1">
            <span className={label}>slug (انگریزی)</span>
            <input required dir="ltr" pattern="[a-z0-9-]+" className={input} value={book.slug} onChange={(e) => setBook((b) => ({ ...b, slug: e.target.value }))} />
          </label>
          <label className="space-y-1">
            <span className={label}>اصل عنوان (عربی)</span>
            <input required dir="rtl" lang="ar" className={input} value={book.titleAr} onChange={(e) => setBook((b) => ({ ...b, titleAr: e.target.value }))} />
          </label>
          <label className="space-y-1">
            <span className={label}>اردو عنوان</span>
            <input required className={input} value={book.titleUr} onChange={(e) => setBook((b) => ({ ...b, titleUr: e.target.value }))} />
          </label>
          <label className="space-y-1">
            <span className={label}>انگریزی عنوان</span>
            <input dir="ltr" className={input} value={book.titleEn} onChange={(e) => setBook((b) => ({ ...b, titleEn: e.target.value }))} />
          </label>
          <label className="space-y-1">
            <span className={label}>مصنف</span>
            <select required className={input} value={book.authorId} onChange={(e) => setBook((b) => ({ ...b, authorId: e.target.value }))}>
              <option value="">— منتخب کریں —</option>
              {authors.map((a) => (
                <option key={a.id} value={a.id}>{a.nameUr}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>علم</span>
            <select required className={input} value={book.subjectId} onChange={(e) => setBook((b) => ({ ...b, subjectId: e.target.value }))}>
              <option value="">— منتخب کریں —</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.nameUr}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>زبانِ اصل</span>
            <select className={input} value={book.originalLanguage} onChange={(e) => setBook((b) => ({ ...b, originalLanguage: e.target.value }))}>
              <option value="ARABIC">عربی</option>
              <option value="PERSIAN">فارسی</option>
              <option value="URDU">اردو</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>کاپی رائٹ</span>
            <select className={input} value={book.copyrightStatus} onChange={(e) => setBook((b) => ({ ...b, copyrightStatus: e.target.value }))}>
              <option value="PUBLIC_DOMAIN">عام</option>
              <option value="LICENSED">لائسنس یافتہ</option>
              <option value="RESEARCHING">تحقیق جاری</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>تاریخی دور</span>
            <input className={input} value={book.historicalPeriodUr} onChange={(e) => setBook((b) => ({ ...b, historicalPeriodUr: e.target.value }))} />
          </label>
          <label className="space-y-1 md:col-span-3">
            <span className={label}>تفصیل (کم از کم ۲۰ حروف)</span>
            <textarea required minLength={20} rows={2} className={input} value={book.descriptionUr} onChange={(e) => setBook((b) => ({ ...b, descriptionUr: e.target.value }))} />
          </label>
          <div className="md:col-span-3">
            <button disabled={busy} className="rounded-md bg-primary px-5 py-2 font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50">
              کتاب محفوظ کریں
            </button>
          </div>
        </form>
      )}

      {tab === "chapter" && (
        <form
          className="mt-4 grid gap-3 md:grid-cols-4"
          onSubmit={(e) => {
            e.preventDefault();
            call(
              "/api/admin/books",
              "PUT",
              {
                bookId: chapter.bookId,
                orderIndex: Number(chapter.orderIndex),
                titleUr: chapter.titleUr,
                titleAr: chapter.titleAr || undefined,
              },
              "نیا باب محفوظ ہو گیا",
            );
          }}
        >
          <label className="space-y-1">
            <span className={label}>کتاب</span>
            <select required className={input} value={chapter.bookId} onChange={(e) => setChapter((c) => ({ ...c, bookId: e.target.value }))}>
              <option value="">— منتخب کریں —</option>
              {books.map((b) => (
                <option key={b.id} value={b.id}>{b.titleUr}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>باب نمبر</span>
            <input required type="number" min={1} className={input} value={chapter.orderIndex} onChange={(e) => setChapter((c) => ({ ...c, orderIndex: Number(e.target.value) }))} />
          </label>
          <label className="space-y-1">
            <span className={label}>باب کا عنوان (اردو)</span>
            <input required minLength={2} className={input} value={chapter.titleUr} onChange={(e) => setChapter((c) => ({ ...c, titleUr: e.target.value }))} />
          </label>
          <label className="space-y-1">
            <span className={label}>اصل عنوان (عربی)</span>
            <input dir="rtl" lang="ar" className={input} value={chapter.titleAr} onChange={(e) => setChapter((c) => ({ ...c, titleAr: e.target.value }))} />
          </label>
          <div className="md:col-span-4">
            <button disabled={busy} className="rounded-md bg-primary px-5 py-2 font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50">
              باب محفوظ کریں
            </button>
          </div>
        </form>
      )}

      {tab === "edition" && (
        <form
          className="mt-4 grid gap-3 md:grid-cols-3"
          onSubmit={(e) => {
            e.preventDefault();
            call(
              "/api/admin/books/editions",
              "POST",
              {
                bookId: edition.bookId,
                editionLabel: edition.editionLabel,
                yearPublishedGregorian: edition.yearPublishedGregorian ? Number(edition.yearPublishedGregorian) : undefined,
                yearPublishedHijri: edition.yearPublishedHijri || undefined,
                volumeCount: Number(edition.volumeCount) || 1,
                editionNotesUr: edition.editionNotesUr || undefined,
                sourceReferenceUr: edition.sourceReferenceUr || undefined,
                licenseStatus: edition.licenseStatus,
              },
              "ایڈیشن محفوظ ہو گیا",
            );
          }}
        >
          <label className="space-y-1">
            <span className={label}>کتاب</span>
            <select required className={input} value={edition.bookId} onChange={(e) => setEdition((d) => ({ ...d, bookId: e.target.value }))}>
              <option value="">— منتخب کریں —</option>
              {books.map((b) => (
                <option key={b.id} value={b.id}>{b.titleUr}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>ایڈیشن کا نام</span>
            <input required minLength={1} className={input} value={edition.editionLabel} onChange={(e) => setEdition((d) => ({ ...d, editionLabel: e.target.value }))} />
          </label>
          <label className="space-y-1">
            <span className={label}>سالِ اشاعت (عیسوی)</span>
            <input type="number" min={1400} max={2100} className={input} value={edition.yearPublishedGregorian} onChange={(e) => setEdition((d) => ({ ...d, yearPublishedGregorian: e.target.value }))} />
          </label>
          <label className="space-y-1">
            <span className={label}>سالِ اشاعت (ہجری)</span>
            <input className={input} value={edition.yearPublishedHijri} onChange={(e) => setEdition((d) => ({ ...d, yearPublishedHijri: e.target.value }))} />
          </label>
          <label className="space-y-1">
            <span className={label}>اجزاء کی تعداد</span>
            <input type="number" min={1} max={40} className={input} value={edition.volumeCount} onChange={(e) => setEdition((d) => ({ ...d, volumeCount: Number(e.target.value) }))} />
          </label>
          <label className="space-y-1">
            <span className={label}>لائسنس</span>
            <select className={input} value={edition.licenseStatus} onChange={(e) => setEdition((d) => ({ ...d, licenseStatus: e.target.value }))}>
              <option value="PUBLIC_DOMAIN">عام</option>
              <option value="LICENSED">لائسنس یافتہ</option>
              <option value="RESEARCHING">تحقیق جاری</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>سورس حوالہ</span>
            <input dir="ltr" className={input} value={edition.sourceReferenceUr} onChange={(e) => setEdition((d) => ({ ...d, sourceReferenceUr: e.target.value }))} />
          </label>
          <label className="space-y-1 md:col-span-2">
            <span className={label}>ایڈیشن نوٹ</span>
            <input className={input} value={edition.editionNotesUr} onChange={(e) => setEdition((d) => ({ ...d, editionNotesUr: e.target.value }))} />
          </label>
          <div className="md:col-span-3">
            <button disabled={busy} className="rounded-md bg-primary px-5 py-2 font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50">
              ایڈیشن محفوظ کریں
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
