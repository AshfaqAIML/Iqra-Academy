"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { pickName, pickTitle } from "@/i18n/content";
import type { AppLocale } from "@/i18n/content";
import { useRouter } from "@/i18n/navigation";
import { apiErrorMessage } from "@/lib/api-error";

/**
 * Book management forms (Prompt 6 §3): create a book (full record), add a
 * chapter, configure an edition — through the real admin APIs. Interface
 * labels are localised; Urdu/Arabic record fields stay RTL content surfaces.
 */

export interface BookFormAuthor {
  id: string;
  nameUr: string;
  nameEn?: string | null;
}
export interface BookFormSubject {
  id: string;
  nameUr: string;
  nameEn?: string | null;
}
export interface BookFormBook {
  id: string;
  titleUr: string;
  titleEn?: string | null;
}

type Tab = "book" | "chapter" | "edition";

export function BookForms({
  authors,
  subjects,
  books,
}: {
  authors: BookFormAuthor[];
  subjects: BookFormSubject[];
  books: BookFormBook[];
}) {
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const t = useTranslations("admin.library");
  const tCommon = useTranslations("admin.common");
  const tLang = useTranslations("common");
  const tErrors = useTranslations("errors");
  const tabs: { key: Tab; label: string }[] = [
    { key: "book", label: t("forms.tabs.book") },
    { key: "chapter", label: t("forms.tabs.chapter") },
    { key: "edition", label: t("forms.tabs.edition") },
  ];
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
        setError(apiErrorMessage(data) ?? tErrors("network"));
        return;
      }
      setSuccess(message);
      router.refresh();
    } catch {
      setError(tErrors("network"));
    } finally {
      setBusy(false);
    }
  };

  const input =
    "w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none";
  const label = "block text-sm font-bold";
  const urduInput = `${input} font-urdu`;

  return (
    <section className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
      <h2 className="text-lg font-bold text-primary">{t("title")}</h2>
      <div className="mt-3 flex flex-wrap gap-2" role="tablist">
        {tabs.map((tItem) => (
          <button
            key={tItem.key}
            role="tab"
            aria-selected={tab === tItem.key}
            onClick={() => setTab(tItem.key)}
            className={`rounded-full px-4 py-1.5 text-sm font-bold ${
              tab === tItem.key ? "bg-primary text-on-primary" : "bg-surface-alt text-ink hover:bg-primary/10"
            }`}
          >
            {tItem.label}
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
              t("forms.success.book"),
            );
          }}
        >
          <label className="space-y-1">
            <span className={label}>{t("forms.fields.slug")}</span>
            <input required dir="ltr" pattern="[a-z0-9-]+" className={input} value={book.slug} onChange={(e) => setBook((b) => ({ ...b, slug: e.target.value }))} />
          </label>
          <label className="space-y-1">
            <span className={label}>{t("forms.fields.titleAr")}</span>
            <input required dir="rtl" lang="ar" className={`${input} font-arabic`} value={book.titleAr} onChange={(e) => setBook((b) => ({ ...b, titleAr: e.target.value }))} />
          </label>
          <label className="space-y-1">
            <span className={label}>{t("forms.fields.titleUr")}</span>
            <input required dir="rtl" lang="ur" className={urduInput} value={book.titleUr} onChange={(e) => setBook((b) => ({ ...b, titleUr: e.target.value }))} />
          </label>
          <label className="space-y-1">
            <span className={label}>{t("forms.fields.titleEn")}</span>
            <input dir="ltr" className={input} value={book.titleEn} onChange={(e) => setBook((b) => ({ ...b, titleEn: e.target.value }))} />
          </label>
          <label className="space-y-1">
            <span className={label}>{t("columns.author")}</span>
            <select required className={input} value={book.authorId} onChange={(e) => setBook((b) => ({ ...b, authorId: e.target.value }))}>
              <option value="">{tCommon("selectPrompt")}</option>
              {authors.map((a) => (
                <option key={a.id} value={a.id}>{pickName(locale, a)}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>{tCommon("subjectLabel")}</span>
            <select required className={input} value={book.subjectId} onChange={(e) => setBook((b) => ({ ...b, subjectId: e.target.value }))}>
              <option value="">{tCommon("selectPrompt")}</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{pickName(locale, s)}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>{t("forms.fields.originalLanguage")}</span>
            <select className={input} value={book.originalLanguage} onChange={(e) => setBook((b) => ({ ...b, originalLanguage: e.target.value }))}>
              <option value="ARABIC">{tLang("languages.ARABIC")}</option>
              <option value="PERSIAN">{tLang("languages.PERSIAN")}</option>
              <option value="URDU">{tLang("languages.URDU")}</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>{t("columns.copyright")}</span>
            <select className={input} value={book.copyrightStatus} onChange={(e) => setBook((b) => ({ ...b, copyrightStatus: e.target.value }))}>
              <option value="PUBLIC_DOMAIN">{tCommon("copyright.PUBLIC_DOMAIN")}</option>
              <option value="LICENSED">{tCommon("copyright.LICENSED")}</option>
              <option value="RESEARCHING">{tCommon("copyright.RESEARCHING")}</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>{t("forms.fields.historicalPeriod")}</span>
            <input dir="rtl" lang="ur" className={urduInput} value={book.historicalPeriodUr} onChange={(e) => setBook((b) => ({ ...b, historicalPeriodUr: e.target.value }))} />
          </label>
          <label className="space-y-1 md:col-span-3">
            <span className={label}>{t("forms.fields.descriptionMin")}</span>
            <textarea required minLength={20} rows={2} dir="rtl" lang="ur" className={`${input} font-urdu`} value={book.descriptionUr} onChange={(e) => setBook((b) => ({ ...b, descriptionUr: e.target.value }))} />
          </label>
          <div className="md:col-span-3">
            <button disabled={busy} className="rounded-md bg-primary px-5 py-2 font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50">
              {t("forms.buttons.saveBook")}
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
              t("forms.success.chapter"),
            );
          }}
        >
          <label className="space-y-1">
            <span className={label}>{tCommon("bookLabel")}</span>
            <select required className={input} value={chapter.bookId} onChange={(e) => setChapter((c) => ({ ...c, bookId: e.target.value }))}>
              <option value="">{tCommon("selectPrompt")}</option>
              {books.map((b) => (
                <option key={b.id} value={b.id}>{pickTitle(locale, b)}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>{t("forms.fields.chapterNumber")}</span>
            <input required type="number" min={1} className={input} value={chapter.orderIndex} onChange={(e) => setChapter((c) => ({ ...c, orderIndex: Number(e.target.value) }))} />
          </label>
          <label className="space-y-1">
            <span className={label}>{t("forms.fields.chapterTitleUr")}</span>
            <input required minLength={2} dir="rtl" lang="ur" className={urduInput} value={chapter.titleUr} onChange={(e) => setChapter((c) => ({ ...c, titleUr: e.target.value }))} />
          </label>
          <label className="space-y-1">
            <span className={label}>{t("forms.fields.titleAr")}</span>
            <input dir="rtl" lang="ar" className={`${input} font-arabic`} value={chapter.titleAr} onChange={(e) => setChapter((c) => ({ ...c, titleAr: e.target.value }))} />
          </label>
          <div className="md:col-span-4">
            <button disabled={busy} className="rounded-md bg-primary px-5 py-2 font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50">
              {t("forms.buttons.saveChapter")}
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
              t("forms.success.edition"),
            );
          }}
        >
          <label className="space-y-1">
            <span className={label}>{tCommon("bookLabel")}</span>
            <select required className={input} value={edition.bookId} onChange={(e) => setEdition((d) => ({ ...d, bookId: e.target.value }))}>
              <option value="">{tCommon("selectPrompt")}</option>
              {books.map((b) => (
                <option key={b.id} value={b.id}>{pickTitle(locale, b)}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>{t("forms.fields.editionLabel")}</span>
            <input required minLength={1} className={input} value={edition.editionLabel} onChange={(e) => setEdition((d) => ({ ...d, editionLabel: e.target.value }))} />
          </label>
          <label className="space-y-1">
            <span className={label}>{t("forms.fields.yearGregorian")}</span>
            <input type="number" min={1400} max={2100} className={input} value={edition.yearPublishedGregorian} onChange={(e) => setEdition((d) => ({ ...d, yearPublishedGregorian: e.target.value }))} />
          </label>
          <label className="space-y-1">
            <span className={label}>{t("forms.fields.yearHijri")}</span>
            <input className={input} value={edition.yearPublishedHijri} onChange={(e) => setEdition((d) => ({ ...d, yearPublishedHijri: e.target.value }))} />
          </label>
          <label className="space-y-1">
            <span className={label}>{t("forms.fields.volumeCount")}</span>
            <input type="number" min={1} max={40} className={input} value={edition.volumeCount} onChange={(e) => setEdition((d) => ({ ...d, volumeCount: Number(e.target.value) }))} />
          </label>
          <label className="space-y-1">
            <span className={label}>{tCommon("licenseLabel")}</span>
            <select className={input} value={edition.licenseStatus} onChange={(e) => setEdition((d) => ({ ...d, licenseStatus: e.target.value }))}>
              <option value="PUBLIC_DOMAIN">{tCommon("copyright.PUBLIC_DOMAIN")}</option>
              <option value="LICENSED">{tCommon("copyright.LICENSED")}</option>
              <option value="RESEARCHING">{tCommon("copyright.RESEARCHING")}</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>{t("forms.fields.sourceReference")}</span>
            <input dir="ltr" className={input} value={edition.sourceReferenceUr} onChange={(e) => setEdition((d) => ({ ...d, sourceReferenceUr: e.target.value }))} />
          </label>
          <label className="space-y-1 md:col-span-2">
            <span className={label}>{t("forms.fields.editionNotes")}</span>
            <input dir="rtl" lang="ur" className={urduInput} value={edition.editionNotesUr} onChange={(e) => setEdition((d) => ({ ...d, editionNotesUr: e.target.value }))} />
          </label>
          <div className="md:col-span-3">
            <button disabled={busy} className="rounded-md bg-primary px-5 py-2 font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50">
              {t("forms.buttons.saveEdition")}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
