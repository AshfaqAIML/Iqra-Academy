"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { EnrolProgrammeOption } from "@/components/student/EnrollmentWidget";

const THEME_OPTIONS = [
  { id: "emerald", labelUr: "زمرد و سنہری" },
  { id: "navy", labelUr: "نیوی و کریم" },
  { id: "parchment", labelUr: "پارچمنٹ و بھورا" },
];

/** Prompt 8 §1 — profile management: identity, language, theme, reading
 *  preferences, selected programme and learning preferences. */
export function ProfileForm({
  initial,
  programmes,
}: {
  initial: {
    displayName: string;
    preferredLanguage: string;
    theme: string;
    readingMode: string;
    defaultProgramId: string | null;
    studyPreferencesUr: string | null;
  };
  programmes: readonly EnrolProgrammeOption[];
}) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(initial.displayName);
  const [preferredLanguage, setPreferredLanguage] = useState(initial.preferredLanguage);
  const [theme, setTheme] = useState(initial.theme);
  const [readingMode, setReadingMode] = useState(initial.readingMode);
  const [defaultProgramId, setDefaultProgramId] = useState(initial.defaultProgramId ?? "");
  const [studyPreferencesUr, setStudyPreferencesUr] = useState(initial.studyPreferencesUr ?? "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    setError(null);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName,
          preferredLanguage,
          theme,
          readingMode,
          ...(defaultProgramId ? { defaultProgramId } : {}),
          studyPreferencesUr,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        const issue = data.issues?.[0]?.message;
        setError(issue ? `درست نہیں: ${issue}` : (data.errorUr ?? "محفوظ نہیں ہو سکا"));
        return;
      }
      if (typeof document !== "undefined") {
        document.documentElement.setAttribute("data-theme", theme);
        try {
          localStorage.setItem("dna-theme", theme);
        } catch {
          /* private mode */
        }
      }
      setMessage("تبدیلیاں محفوظ ہو گئیں");
      router.refresh();
    } catch {
      setError("رابطہ ناکام رہا — دوبارہ کوشش کیجیے");
    } finally {
      setBusy(false);
    }
  };

  const field =
    "w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none";

  return (
    <form onSubmit={save} className="space-y-5">
      <label className="block space-y-1.5">
        <span className="text-base font-bold">نام</span>
        <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} className={field} required />
      </label>

      <fieldset className="space-y-1.5">
        <legend className="text-base font-bold">پسندیدہ زبان</legend>
        <div className="flex gap-4">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="plang"
              checked={preferredLanguage === "ur"}
              onChange={() => setPreferredLanguage("ur")}
            />
            اردو
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="plang"
              checked={preferredLanguage === "en"}
              onChange={() => setPreferredLanguage("en")}
            />
            English
          </label>
        </div>
      </fieldset>

      <fieldset className="space-y-1.5">
        <legend className="text-base font-bold">اندازِ نظر (تھیم)</legend>
        <div className="flex flex-wrap gap-4">
          {THEME_OPTIONS.map((t) => (
            <label key={t.id} className="flex items-center gap-2">
              <input type="radio" name="ptheme" checked={theme === t.id} onChange={() => setTheme(t.id)} />
              {t.labelUr}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-1.5">
        <legend className="text-base font-bold">مطالعے کا انداز</legend>
        <div className="flex gap-4">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="rmode"
              checked={readingMode === "day"}
              onChange={() => setReadingMode("day")}
            />
            دن
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="rmode"
              checked={readingMode === "night"}
              onChange={() => setReadingMode("night")}
            />
            رات
          </label>
        </div>
      </fieldset>

      <label className="block space-y-1.5">
        <span className="text-base font-bold">ممنتخب نصابی پروگرام</span>
        <select value={defaultProgramId} onChange={(e) => setDefaultProgramId(e.target.value)} className={field}>
          <option value="">کوئی نہیں</option>
          {programmes.map((p) => (
            <option key={p.id} value={p.id}>
              {p.titleUr}
            </option>
          ))}
        </select>
      </label>

      <label className="block space-y-1.5">
        <span className="text-base font-bold">تعلیمی ترجیحات</span>
        <textarea
          rows={4}
          value={studyPreferencesUr}
          onChange={(e) => setStudyPreferencesUr(e.target.value)}
          placeholder="اپنے مطالعے کا انداز بیان کیجیے…"
          className={`${field} leading-8`}
        />
      </label>

      {error && (
        <p role="alert" className="rounded-md bg-danger/10 px-4 py-2 text-base text-danger">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="rounded-md bg-primary/10 px-4 py-2 text-base text-primary">
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="rounded-md bg-primary px-6 py-2.5 text-base font-bold text-on-primary transition-colors hover:bg-primary-soft disabled:opacity-50"
      >
        {busy ? "…محفوظ ہو رہا ہے" : "تبدیلیاں محفوظ کیجیے"}
      </button>
    </form>
  );
}
