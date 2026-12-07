"use client";

import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { useState } from "react";
import { StudyItemRemoval } from "@/components/student/StudyItemRemoval";
import { apiErrorMessage, apiValidationIssue } from "@/lib/api-error";

export interface VocabRow {
  id: string;
  wordAr: string;
  meaningUr: string;
  meaningEn: string | null;
  rootLetters: string | null;
  grammaticalCategory: string | null;
  personalNoteUr: string | null;
  sourceLessonId: string | null;
  sourceLessonTitleUr: string | null;
  sourceLessonCode: string | null;
}

export interface LessonOption {
  id: string;
  titleUr: string;
  uniqueLessonCode: string;
  bookTitleUr: string | null;
}

/** Grammatical categories of Arabic grammar — scholarly terminology kept
 *  as recorded (the stored value IS the Urdu grammatical term). */
const GRAMMATICAL_CATEGORIES = ["اسم", "فعل", "حرف", "ضمیر", "اسم فاعل", "اسم مفعول", "مصدر", "مبالغہ", "صفت مشبہہ"];

/** Prompt 8 §6 — the Arabic vocabulary notebook (add, edit, remove).
 *  Saved words are user content (Arabic/Urdu) and are never translated. */
export function VocabularyNotebook({
  initialRows,
  lessons,
}: {
  initialRows: readonly VocabRow[];
  lessons: readonly LessonOption[];
}) {
  const router = useRouter();
  const t = useTranslations("vocabulary");
  const tStudy = useTranslations("study");
  const tCommon = useTranslations("common");
  const tErrors = useTranslations("errors");
  const [rows, setRows] = useState<readonly VocabRow[]>(initialRows);
  const [form, setForm] = useState({
    wordAr: "",
    meaningUr: "",
    meaningEn: "",
    rootLetters: "",
    grammaticalCategory: "",
    sourceLessonId: "",
    personalNoteUr: "",
  });
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const field =
    "w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none";

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      const payload = {
        wordAr: form.wordAr,
        meaningUr: form.meaningUr,
        ...(form.meaningEn.trim() ? { meaningEn: form.meaningEn.trim() } : {}),
        ...(form.rootLetters.trim() ? { rootLetters: form.rootLetters.trim() } : {}),
        ...(form.grammaticalCategory ? { grammaticalCategory: form.grammaticalCategory } : {}),
        ...(form.sourceLessonId ? { sourceLessonId: form.sourceLessonId } : {}),
        ...(form.personalNoteUr.trim() ? { personalNoteUr: form.personalNoteUr.trim() } : {}),
      };
      const res = await fetch(editing ? `/api/vocabulary?id=${editing}` : "/api/vocabulary", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        const issue = apiValidationIssue(data);
        setError(issue ? t("invalid", { issue }) : (apiErrorMessage(data) ?? tErrors("network")));
        return;
      }
      setForm({
        wordAr: "",
        meaningUr: "",
        meaningEn: "",
        rootLetters: "",
        grammaticalCategory: "",
        sourceLessonId: "",
        personalNoteUr: "",
      });
      setEditing(null);
      router.refresh();
      // optimistic local refresh via the server-provided row
      const saved = data.data.entry;
      const mapped: VocabRow = {
        id: saved.id,
        wordAr: saved.wordAr,
        meaningUr: saved.meaningUr,
        meaningEn: saved.meaningEn,
        rootLetters: saved.rootLetters,
        grammaticalCategory: saved.grammaticalCategory,
        personalNoteUr: saved.personalNoteUr,
        sourceLessonId: saved.sourceLessonId,
        sourceLessonTitleUr: saved.sourceLesson?.titleUr ?? null,
        sourceLessonCode: saved.sourceLesson?.uniqueLessonCode ?? null,
      };
      setRows((rs) => [mapped, ...rs.filter((r) => r.id !== mapped.id)]);
    } catch {
      setError(tErrors("network"));
    } finally {
      setBusy(false);
    }
  };

  const edit = (row: VocabRow) => {
    setEditing(row.id);
    setForm({
      wordAr: row.wordAr,
      meaningUr: row.meaningUr,
      meaningEn: row.meaningEn ?? "",
      rootLetters: row.rootLetters ?? "",
      grammaticalCategory: row.grammaticalCategory ?? "",
      sourceLessonId: row.sourceLessonId ?? "",
      personalNoteUr: row.personalNoteUr ?? "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-8">
      {/* ---- add / edit form ---- */}
      <div className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
        <h2 className="text-lg font-bold text-primary">{editing ? t("editTitle") : t("newTitle")}</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
          className="mt-4 grid gap-4 sm:grid-cols-2"
        >
          <label className="space-y-1.5">
            <span className="block text-sm font-bold">{t("wordAr")}</span>
            <input
              dir="rtl"
              lang="ar"
              required
              value={form.wordAr}
              onChange={(e) => setForm((f) => ({ ...f, wordAr: e.target.value }))}
              placeholder={t("wordPlaceholder")}
              className={`${field} font-arabic`}
            />
          </label>
          <label className="space-y-1.5">
            <span className="block text-sm font-bold">{t("meaningUr")}</span>
            <input
              dir="rtl"
              lang="ur"
              required
              value={form.meaningUr}
              onChange={(e) => setForm((f) => ({ ...f, meaningUr: e.target.value }))}
              placeholder={t("meaningUrPlaceholder")}
              className={`${field} font-urdu`}
            />
          </label>
          <label className="space-y-1.5">
            <span className="block text-sm font-bold">{t("meaningEn")}</span>
            <input
              dir="ltr"
              value={form.meaningEn}
              onChange={(e) => setForm((f) => ({ ...f, meaningEn: e.target.value }))}
              placeholder={t("meaningEnPlaceholder")}
              className={`${field} font-latin`}
            />
          </label>
          <label className="space-y-1.5">
            <span className="block text-sm font-bold">{t("rootLetters")}</span>
            <input
              dir="rtl"
              lang="ar"
              value={form.rootLetters}
              onChange={(e) => setForm((f) => ({ ...f, rootLetters: e.target.value }))}
              placeholder={t("rootPlaceholder")}
              className={`${field} font-arabic`}
            />
          </label>
          <label className="space-y-1.5">
            <span className="block text-sm font-bold">{t("grammaticalCategory")}</span>
            <select
              value={form.grammaticalCategory}
              onChange={(e) => setForm((f) => ({ ...f, grammaticalCategory: e.target.value }))}
              className={field}
            >
              <option value="">{t("selectPlaceholder")}</option>
              {GRAMMATICAL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5">
            <span className="block text-sm font-bold">{t("sourceLesson")}</span>
            <select
              value={form.sourceLessonId}
              onChange={(e) => setForm((f) => ({ ...f, sourceLessonId: e.target.value }))}
              className={field}
            >
              <option value="">{t("noneOption")}</option>
              {lessons.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.titleUr}
                  {l.bookTitleUr ? ` — ${l.bookTitleUr}` : ""}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5 sm:col-span-2">
            <span className="block text-sm font-bold">{t("personalNote")}</span>
            <textarea
              rows={2}
              value={form.personalNoteUr}
              onChange={(e) => setForm((f) => ({ ...f, personalNoteUr: e.target.value }))}
              placeholder={t("personalNotePlaceholder")}
              className={`${field} leading-8`}
            />
          </label>
          {error && (
            <p role="alert" className="rounded-md bg-danger/10 px-4 py-2 text-sm text-danger sm:col-span-2">
              {error}
            </p>
          )}
          <div className="flex gap-3 sm:col-span-2">
            <button
              type="submit"
              disabled={busy}
              className="rounded-md bg-primary px-6 py-2.5 text-base font-bold text-on-primary transition-colors hover:bg-primary-soft disabled:opacity-50"
            >
              {busy ? tCommon("saving") : editing ? t("saveEdit") : t("saveNew")}
            </button>
            {editing && (
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setForm({
                    wordAr: "",
                    meaningUr: "",
                    meaningEn: "",
                    rootLetters: "",
                    grammaticalCategory: "",
                    sourceLessonId: "",
                    personalNoteUr: "",
                  });
                }}
                className="rounded-md border border-line px-5 py-2.5 text-base hover:bg-surface-alt"
              >
                {tCommon("cancel")}
              </button>
            )}
          </div>
        </form>
      </div>

      {/* ---- saved words ---- */}
      {rows.length === 0 ? (
        <p className="rounded-lg border border-dashed border-line px-5 py-8 text-center text-base text-ink-muted">
          {t("empty")}
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {rows.map((r) => (
            <li key={r.id} className="rounded-lg border border-line bg-surface-raised p-4 shadow-card">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p dir="rtl" lang="ar" className="font-arabic text-2xl leading-relaxed text-primary">
                    {r.wordAr}
                  </p>
                  {r.rootLetters && (
                    <p className="mt-1 text-xs text-ink-muted" dir="rtl">
                      {t("rootLabel")}{" "}
                      <span lang="ar" className="font-arabic">{r.rootLetters}</span>
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => edit(r)}
                    className="rounded-md border border-line px-3 py-1.5 text-xs hover:bg-surface-alt"
                  >
                    {tCommon("edit")}
                  </button>
                  <StudyItemRemoval endpoint="/api/vocabulary" id={r.id} label={tStudy("deleteBtn")} />
                </div>
              </div>
              <p dir="rtl" lang="ur" className="font-urdu mt-2 text-base leading-8">{r.meaningUr}</p>
              {r.meaningEn && (
                <p dir="ltr" className="mt-1 text-start text-sm text-ink-muted font-latin">
                  {r.meaningEn}
                </p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                {r.grammaticalCategory && (
                  <span className="rounded-full bg-surface-alt px-2.5 py-0.5" dir="rtl" lang="ur">{r.grammaticalCategory}</span>
                )}
                {r.sourceLessonTitleUr && r.sourceLessonCode && (
                  <Link href={`/read/${r.sourceLessonCode}`} className="text-accent hover:underline">
                    {t("sourceLabel")}{" "}
                    <span dir="rtl" lang="ur" className="font-urdu">{r.sourceLessonTitleUr}</span>
                    <span aria-hidden className="rtl:hidden"> →</span>
                    <span aria-hidden className="ltr:hidden"> ←</span>
                  </Link>
                )}
              </div>
              {r.personalNoteUr && (
                <p dir="rtl" lang="ur" className="font-urdu mt-2 rounded-md bg-surface-alt/60 px-3 py-2 text-sm leading-7 text-ink">
                  {r.personalNoteUr}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
