"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Curriculum creation forms (Prompt 6 §2): stage, year, class,
 * subject-to-year assignment, book-to-subject assignment and prerequisites —
 * all through the real admin APIs. Existing rows are never silently
 * overwritten (duplicate errors surface from the API).
 */

export interface FormYear {
  id: string;
  yearNumber: number;
  titleUr: string;
  stageId: string | null;
  mappings: { id: string; subjectId: string; subjectNameUr: string }[];
}
export interface FormStage {
  id: string;
  stageKey: string;
  titleUr: string;
}
export interface FormSubject {
  id: string;
  nameUr: string;
}
export interface FormBook {
  id: string;
  titleUr: string;
}

type Tab = "stage" | "year" | "class" | "subject" | "book" | "prereq";

const TABS: { key: Tab; label: string }[] = [
  { key: "stage", label: "مرحلہ" },
  { key: "year", label: "تعلیمی سال" },
  { key: "class", label: "کلاس" },
  { key: "subject", label: "مضمون" },
  { key: "book", label: "کتاب" },
  { key: "prereq", label: "پیش نصابی" },
];

const STAGE_KEYS = [
  { key: "PREPARATORY", label: "تعدیب (Preparatory)" },
  { key: "PRIMARY", label: "ابتدائی (Primary)" },
  { key: "SECONDARY", label: "ثانوی (Secondary)" },
  { key: "ALIMIYYAH", label: "عالمیت (Alimiyyah)" },
  { key: "FAZILAT", label: "فضیلت (Fazilat)" },
];

export function CurriculumForms({
  programId,
  durationYears,
  stages,
  years,
  subjects,
  books,
}: {
  programId: string;
  durationYears: number;
  stages: FormStage[];
  years: FormYear[];
  subjects: FormSubject[];
  books: FormBook[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("stage");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [stage, setStage] = useState({ stageKey: "PREPARATORY", titleUr: "", descriptionUr: "" });
  const [year, setYear] = useState({ yearNumber: 1, titleUr: "", stageId: "", focusUr: "" });
  const [cls, setCls] = useState({ academicYearId: "", nameUr: "", sectionLabel: "" });
  const [mapping, setMapping] = useState({
    academicYearId: "",
    subjectId: "",
    objectivesUr: "",
    learningHours: 60,
    assessmentRequirementsUr: "",
  });
  const [bookMap, setBookMap] = useState({ mappingId: "", bookId: "", scopeUr: "مکمل کتاب" });
  const [prereq, setPrereq] = useState({ mappingId: "", prerequisiteMappingId: "", noteUr: "" });

  const allMappings = years.flatMap((y) =>
    y.mappings.map((m) => ({ ...m, yearLabel: `سال ${y.yearNumber} — ${m.subjectNameUr}` })),
  );

  const call = async (url: string, method: string, body: unknown, successMessage: string) => {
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
      setSuccess(successMessage);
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
      <h2 className="text-lg font-bold text-primary">نصابی تشکیل</h2>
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

      {tab === "stage" && (
        <form
          className="mt-4 grid gap-3 md:grid-cols-3"
          onSubmit={(e) => {
            e.preventDefault();
            call(
              "/api/admin/curriculum/stages",
              "POST",
              { programId, ...stage, orderIndex: stages.length + 1 },
              "نیا مرحلہ بن گیا",
            );
          }}
        >
          <label className="space-y-1">
            <span className={label}>مرحلہ کی کلید</span>
            <select
              className={input}
              value={stage.stageKey}
              onChange={(e) => setStage((s) => ({ ...s, stageKey: e.target.value }))}
            >
              {STAGE_KEYS.map((k) => (
                <option key={k.key} value={k.key}>
                  {k.label}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>عنوان (اردو)</span>
            <input
              required
              minLength={3}
              className={input}
              value={stage.titleUr}
              onChange={(e) => setStage((s) => ({ ...s, titleUr: e.target.value }))}
            />
          </label>
          <label className="space-y-1 md:col-span-1">
            <span className={label}>تفصیل</span>
            <input
              className={input}
              value={stage.descriptionUr}
              onChange={(e) => setStage((s) => ({ ...s, descriptionUr: e.target.value }))}
            />
          </label>
          <div className="md:col-span-3">
            <button disabled={busy} className="rounded-md bg-primary px-5 py-2 font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50">
              مرحلہ بنائیں
            </button>
          </div>
        </form>
      )}

      {tab === "year" && (
        <form
          className="mt-4 grid gap-3 md:grid-cols-4"
          onSubmit={(e) => {
            e.preventDefault();
            call(
              "/api/admin/curriculum/years",
              "POST",
              {
                programId,
                yearNumber: Number(year.yearNumber),
                titleUr: year.titleUr,
                stageId: year.stageId || undefined,
                focusUr: year.focusUr || undefined,
              },
              "نیا تعلیمی سال بن گیا",
            );
          }}
        >
          <label className="space-y-1">
            <span className={label}>سال نمبر</span>
            <input
              required
              type="number"
              min={1}
              max={durationYears}
              className={input}
              value={year.yearNumber}
              onChange={(e) => setYear((y) => ({ ...y, yearNumber: Number(e.target.value) }))}
            />
          </label>
          <label className="space-y-1">
            <span className={label}>عنوان</span>
            <input
              required
              minLength={2}
              className={input}
              value={year.titleUr}
              onChange={(e) => setYear((y) => ({ ...y, titleUr: e.target.value }))}
            />
          </label>
          <label className="space-y-1">
            <span className={label}>مرحلہ</span>
            <select
              className={input}
              value={year.stageId}
              onChange={(e) => setYear((y) => ({ ...y, stageId: e.target.value }))}
            >
              <option value="">— کوئی نہیں —</option>
              {stages.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.titleUr}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>نصابی مرکز</span>
            <input
              className={input}
              value={year.focusUr}
              onChange={(e) => setYear((y) => ({ ...y, focusUr: e.target.value }))}
            />
          </label>
          <div className="md:col-span-4">
            <button disabled={busy} className="rounded-md bg-primary px-5 py-2 font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50">
              سال بنائیں
            </button>
          </div>
        </form>
      )}

      {tab === "class" && (
        <form
          className="mt-4 grid gap-3 md:grid-cols-3"
          onSubmit={(e) => {
            e.preventDefault();
            call(
              "/api/admin/curriculum/classes",
              "POST",
              {
                academicYearId: cls.academicYearId,
                nameUr: cls.nameUr,
                sectionLabel: cls.sectionLabel || undefined,
              },
              "نئی کلاس بن گئی",
            );
          }}
        >
          <label className="space-y-1">
            <span className={label}>تعلیمی سال</span>
            <select
              required
              className={input}
              value={cls.academicYearId}
              onChange={(e) => setCls((c) => ({ ...c, academicYearId: e.target.value }))}
            >
              <option value="">— منتخب کریں —</option>
              {years.map((y) => (
                <option key={y.id} value={y.id}>
                  {y.yearNumber}. {y.titleUr}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>کلاس کا نام</span>
            <input
              required
              minLength={2}
              className={input}
              value={cls.nameUr}
              onChange={(e) => setCls((c) => ({ ...c, nameUr: e.target.value }))}
            />
          </label>
          <label className="space-y-1">
            <span className={label}>سیکشن</span>
            <input
              className={input}
              value={cls.sectionLabel}
              onChange={(e) => setCls((c) => ({ ...c, sectionLabel: e.target.value }))}
            />
          </label>
          <div className="md:col-span-3">
            <button disabled={busy} className="rounded-md bg-primary px-5 py-2 font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50">
              کلاس بنائیں
            </button>
          </div>
        </form>
      )}

      {tab === "subject" && (
        <form
          className="mt-4 grid gap-3 md:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            call(
              "/api/admin/curriculum/mappings",
              "POST",
              {
                academicYearId: mapping.academicYearId,
                subjectId: mapping.subjectId,
                objectivesUr: mapping.objectivesUr || undefined,
                learningHours: Number(mapping.learningHours) || undefined,
                assessmentRequirementsUr: mapping.assessmentRequirementsUr || undefined,
              },
              "مضمون سال سے منسلک ہو گیا",
            );
          }}
        >
          <label className="space-y-1">
            <span className={label}>تعلیمی سال</span>
            <select
              required
              className={input}
              value={mapping.academicYearId}
              onChange={(e) => setMapping((m) => ({ ...m, academicYearId: e.target.value }))}
            >
              <option value="">— منتخب کریں —</option>
              {years.map((y) => (
                <option key={y.id} value={y.id}>
                  {y.yearNumber}. {y.titleUr}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>علم</span>
            <select
              required
              className={input}
              value={mapping.subjectId}
              onChange={(e) => setMapping((m) => ({ ...m, subjectId: e.target.value }))}
            >
              <option value="">— منتخب کریں —</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nameUr}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 md:col-span-2">
            <span className={label}>مقاصد (اردو)</span>
            <textarea
              rows={2}
              className={input}
              value={mapping.objectivesUr}
              onChange={(e) => setMapping((m) => ({ ...m, objectivesUr: e.target.value }))}
            />
          </label>
          <label className="space-y-1">
            <span className={label}>تعلیمی گھنٹے</span>
            <input
              type="number"
              min={1}
              max={2000}
              className={input}
              value={mapping.learningHours}
              onChange={(e) => setMapping((m) => ({ ...m, learningHours: Number(e.target.value) }))}
            />
          </label>
          <label className="space-y-1">
            <span className={label}>جانچ</span>
            <input
              className={input}
              value={mapping.assessmentRequirementsUr}
              onChange={(e) => setMapping((m) => ({ ...m, assessmentRequirementsUr: e.target.value }))}
            />
          </label>
          <div className="md:col-span-2">
            <button disabled={busy} className="rounded-md bg-primary px-5 py-2 font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50">
              مضمون منسلک کریں
            </button>
          </div>
        </form>
      )}

      {tab === "book" && (
        <form
          className="mt-4 grid gap-3 md:grid-cols-3"
          onSubmit={(e) => {
            e.preventDefault();
            call(
              "/api/admin/curriculum/mappings/book",
              "POST",
              { subjectMappingId: bookMap.mappingId, bookId: bookMap.bookId, objectivesUr: bookMap.scopeUr },
              "کتاب مضمون کے نصاب سے منسلک ہو گئی",
            );
          }}
        >
          <label className="space-y-1">
            <span className={label}>مضمونی نقشہ</span>
            <select
              required
              className={input}
              value={bookMap.mappingId}
              onChange={(e) => setBookMap((b) => ({ ...b, mappingId: e.target.value }))}
            >
              <option value="">— منتخب کریں —</option>
              {allMappings.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.yearLabel}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>کتاب</span>
            <select
              required
              className={input}
              value={bookMap.bookId}
              onChange={(e) => setBookMap((b) => ({ ...b, bookId: e.target.value }))}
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
            <span className={label}>دائرہ مطالعہ</span>
            <input
              className={input}
              value={bookMap.scopeUr}
              onChange={(e) => setBookMap((b) => ({ ...b, scopeUr: e.target.value }))}
            />
          </label>
          <div className="md:col-span-3">
            <button disabled={busy} className="rounded-md bg-primary px-5 py-2 font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50">
              کتاب مقرر کریں
            </button>
          </div>
        </form>
      )}

      {tab === "prereq" && (
        <form
          className="mt-4 grid gap-3 md:grid-cols-3"
          onSubmit={(e) => {
            e.preventDefault();
            call(
              "/api/admin/curriculum/mappings",
              "PUT",
              {
                mappingId: prereq.mappingId,
                prerequisiteMappingId: prereq.prerequisiteMappingId,
                type: "SUBJECT",
                noteUr: prereq.noteUr || undefined,
              },
              "پیش نصابی رشتہ محفوظ ہو گیا",
            );
          }}
        >
          <label className="space-y-1">
            <span className={label}>علم (جس کی شرط لگانی ہے)</span>
            <select
              required
              className={input}
              value={prereq.mappingId}
              onChange={(e) => setPrereq((p) => ({ ...p, mappingId: e.target.value }))}
            >
              <option value="">— منتخب کریں —</option>
              {allMappings.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.yearLabel}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>پیش نصابی علم</span>
            <select
              required
              className={input}
              value={prereq.prerequisiteMappingId}
              onChange={(e) => setPrereq((p) => ({ ...p, prerequisiteMappingId: e.target.value }))}
            >
              <option value="">— منتخب کریں —</option>
              {allMappings
                .filter((m) => m.id !== prereq.mappingId)
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.yearLabel}
                  </option>
                ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>نوٹ</span>
            <input
              className={input}
              value={prereq.noteUr}
              onChange={(e) => setPrereq((p) => ({ ...p, noteUr: e.target.value }))}
            />
          </label>
          <div className="md:col-span-3">
            <button disabled={busy} className="rounded-md bg-primary px-5 py-2 font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50">
              پیش نصابی محفوظ کریں
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
