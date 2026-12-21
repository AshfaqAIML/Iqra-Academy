"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { pickName, pickTitle, type AppLocale } from "@/i18n/content";
import { useRouter } from "@/i18n/navigation";
import { apiErrorMessage } from "@/lib/api-error";

/** Lesson creation form (Prompt 6 §4) — POST /api/admin/lessons.
 *  Interface labels localised; the lesson title is Urdu content (RTL). */
export function LessonCreateForm({
  books,
  subjects,
}: {
  books: {
    id: string;
    titleUr: string;
    titleEn?: string | null;
    chapters: { id: string; orderIndex: number; titleUr: string }[];
  }[];
  subjects: { id: string; nameUr: string; nameEn?: string | null }[];
}) {
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const t = useTranslations("admin.lessons.form");
  const tCommon = useTranslations("admin.common");
  const tErrors = useTranslations("errors");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [form, setForm] = useState({
    uniqueLessonCode: "",
    bookId: "",
    chapterId: "",
    subjectId: "",
    orderIndex: 1,
    titleUr: "",
    estimatedDurationMinutes: 15,
  });

  const selectedBook = books.find((b) => b.id === form.bookId);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/admin/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uniqueLessonCode: form.uniqueLessonCode,
          bookId: form.bookId,
          chapterId: form.chapterId || undefined,
          subjectId: form.subjectId,
          orderIndex: Number(form.orderIndex),
          titleUr: form.titleUr,
          estimatedDurationMinutes: Number(form.estimatedDurationMinutes),
          blocks: [],
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(apiErrorMessage(data) ?? tErrors("network"));
        return;
      }
      setSuccess(t("success"));
      setForm((f) => ({ ...f, uniqueLessonCode: "", titleUr: "" }));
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

  return (
    <section className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
      <h2 className="text-lg font-bold text-primary">{t("title")}</h2>
      <form className="mt-3 grid gap-3 md:grid-cols-3" onSubmit={submit}>
        <label className="space-y-1">
          <span className={label}>{t("lessonCode")}</span>
          <input
            required
            dir="ltr"
            pattern="[A-Z0-9-]+"
            placeholder="SARF-MZ-CH01-L04"
            className={input}
            value={form.uniqueLessonCode}
            onChange={(e) => setForm((f) => ({ ...f, uniqueLessonCode: e.target.value.toUpperCase() }))}
          />
        </label>
        <label className="space-y-1">
          <span className={label}>{tCommon("bookLabel")}</span>
          <select
            required
            className={input}
            value={form.bookId}
            onChange={(e) => setForm((f) => ({ ...f, bookId: e.target.value, chapterId: "" }))}
          >
            <option value="">{tCommon("selectPrompt")}</option>
            {books.map((b) => (
              <option key={b.id} value={b.id}>
                {pickTitle(locale, b)}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className={label}>{t("chapterOptional")}</span>
          <select
            className={input}
            value={form.chapterId}
            onChange={(e) => setForm((f) => ({ ...f, chapterId: e.target.value }))}
            disabled={!selectedBook}
          >
            <option value="">{tCommon("noneOption")}</option>
            {selectedBook?.chapters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.orderIndex}. {c.titleUr}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className={label}>{tCommon("subjectLabel")}</span>
          <select
            required
            className={input}
            value={form.subjectId}
            onChange={(e) => setForm((f) => ({ ...f, subjectId: e.target.value }))}
          >
            <option value="">{tCommon("selectPrompt")}</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {pickName(locale, s)}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className={label}>{t("orderIndex")}</span>
          <input
            required
            type="number"
            min={1}
            className={input}
            value={form.orderIndex}
            onChange={(e) => setForm((f) => ({ ...f, orderIndex: Number(e.target.value) }))}
          />
        </label>
        <label className="space-y-1">
          <span className={label}>{tCommon("lessonTitleLabel")}</span>
          <input
            required
            minLength={3}
            dir="rtl"
            lang="ur"
            className={`${input} font-urdu`}
            value={form.titleUr}
            onChange={(e) => setForm((f) => ({ ...f, titleUr: e.target.value }))}
          />
        </label>
        {error && (
          <p role="alert" className="md:col-span-3 rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}
        {success && (
          <p className="md:col-span-3 rounded-md bg-success/10 px-3 py-2 text-sm font-bold text-success">
            ✓ {success}
          </p>
        )}
        <div className="md:col-span-3">
          <button
            disabled={busy}
            className="rounded-md bg-primary px-5 py-2 font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50"
          >
            {t("submit")}
          </button>
        </div>
      </form>
    </section>
  );
}
