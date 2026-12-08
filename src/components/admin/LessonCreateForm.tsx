"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/** Lesson creation form (Prompt 6 §4) — POST /api/admin/lessons. */
export function LessonCreateForm({
  books,
  subjects,
}: {
  books: {
    id: string;
    titleUr: string;
    chapters: { id: string; orderIndex: number; titleUr: string }[];
  }[];
  subjects: { id: string; nameUr: string }[];
}) {
  const router = useRouter();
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
        setError(data.errorUr ?? data.error ?? "محفوظ نہیں ہوا");
        return;
      }
      setSuccess("نیا سبق بن گیا — ایڈیٹر میں کھول کر بلاکس لکھیں");
      setForm((f) => ({ ...f, uniqueLessonCode: "", titleUr: "" }));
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
      <h2 className="text-lg font-bold text-primary">نیا سبق</h2>
      <form className="mt-3 grid gap-3 md:grid-cols-3" onSubmit={submit}>
        <label className="space-y-1">
          <span className={label}>سبق کوڈ (بڑے حروف و -)</span>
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
          <span className={label}>کتاب</span>
          <select
            required
            className={input}
            value={form.bookId}
            onChange={(e) => setForm((f) => ({ ...f, bookId: e.target.value, chapterId: "" }))}
          >
            <option value="">— منتخب کریں —</option>
            {books.map((b) => (
              <option key={b.id} value={b.id}>
                {b.titleUr}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className={label}>باب (اختیاری)</span>
          <select
            className={input}
            value={form.chapterId}
            onChange={(e) => setForm((f) => ({ ...f, chapterId: e.target.value }))}
            disabled={!selectedBook}
          >
            <option value="">— کوئی نہیں —</option>
            {selectedBook?.chapters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.orderIndex}. {c.titleUr}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className={label}>علم</span>
          <select
            required
            className={input}
            value={form.subjectId}
            onChange={(e) => setForm((f) => ({ ...f, subjectId: e.target.value }))}
          >
            <option value="">— منتخب کریں —</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nameUr}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className={label}>ترتیب نمبر</span>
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
          <span className={label}>عنوانِ سبق</span>
          <input
            required
            minLength={3}
            className={input}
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
            سبق بنائیں
          </button>
        </div>
      </form>
    </section>
  );
}
