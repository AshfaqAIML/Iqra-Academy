"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { EnrolProgrammeOption } from "@/components/student/EnrollmentWidget";

/**
 * Prompt 8 §1–2 — registration with preferred language, selected programme,
 * academic starting level and learning preferences. Two steps, one request:
 * the account and the initial enrolment are created atomically.
 */
export function RegisterForm({ programmes }: { programmes: readonly EnrolProgrammeOption[] }) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    displayName: "",
    email: "",
    password: "",
    preferredLanguage: "ur",
  });
  const [programmeId, setProgrammeId] = useState("");
  const [year, setYear] = useState(1);
  const [preferences, setPreferences] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const programme = programmes.find((p) => p.id === programmeId);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const next = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.displayName.trim().length < 3 || !form.email || form.password.length < 10) {
      setError("نام، ای میل اور کم از کم ۱۰ حروف کا پاس ورڈ درج کیجیے");
      return;
    }
    setError(null);
    setStep(2);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          ...(programmeId
            ? {
                initialEnrollment: { curriculumProgramId: programmeId, startYearNumber: year },
              }
            : {}),
          ...(preferences.trim() ? { studyPreferencesUr: preferences.trim() } : {}),
        }),
      });
      const body = await res.json();
      if (!res.ok || !body.ok) {
        const issue = body.issues?.[0]?.message;
        setError(issue ? `درست نہیں: ${issue}` : (body.errorUr ?? "رجسٹریشن ناکام رہی"));
        setStep(1);
        return;
      }
      router.push("/dashboard");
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
    <div className="rounded-lg bg-surface-raised p-8 shadow-modal">
      <h1 className="text-2xl font-bold text-primary">رجسٹریشن</h1>
      <p className="mt-1 text-sm text-ink-muted">
        نیا اکاؤنٹ بنائیے — طلبہ کو طالب علم کا کردار خود بخود ملتا ہے۔
      </p>

      {/* step indicator */}
      <ol className="mt-4 flex items-center gap-2 text-xs text-ink-muted" aria-label="رجسٹریشن کے مراحل">
        <li className={step === 1 ? "font-bold text-primary" : ""}>۱۔ اکاؤنٹ</li>
        <li aria-hidden>→</li>
        <li className={step === 2 ? "font-bold text-primary" : ""}>۲۔ تعلیمی تفصیلات</li>
      </ol>

      {step === 1 ? (
        <form onSubmit={next} className="mt-6 space-y-4">
          <label className="block space-y-1.5">
            <span className="text-base font-bold">نام</span>
            <input type="text" required value={form.displayName} onChange={set("displayName")} className={field} />
          </label>
          <label className="block space-y-1.5">
            <span className="text-base font-bold">ای میل</span>
            <input type="email" required dir="ltr" value={form.email} onChange={set("email")} className={field} />
          </label>
          <label className="block space-y-1.5">
            <span className="text-base font-bold">پاس ورڈ</span>
            <input type="password" required dir="ltr" value={form.password} onChange={set("password")} className={field} />
            <span className="block text-xs text-ink-muted">
              کم از کم ۱۰ حروف، ایک بڑا حرف، ایک چھوٹا حرف اور ایک عدد
            </span>
          </label>
          <fieldset className="space-y-1.5">
            <legend className="text-base font-bold">پسندیدہ زبان</legend>
            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="lang"
                  value="ur"
                  checked={form.preferredLanguage === "ur"}
                  onChange={() => setForm((f) => ({ ...f, preferredLanguage: "ur" }))}
                />
                اردو
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="lang"
                  value="en"
                  checked={form.preferredLanguage === "en"}
                  onChange={() => setForm((f) => ({ ...f, preferredLanguage: "en" }))}
                />
                English
              </label>
            </div>
          </fieldset>
          {error && (
            <p role="alert" className="rounded-md bg-danger/10 px-4 py-2 text-base text-danger">
              {error}
            </p>
          )}
          <button
            type="submit"
            className="w-full rounded-md bg-primary px-5 py-2.5 text-base font-bold text-on-primary transition-colors hover:bg-primary-soft"
          >
            آگے بڑھیے
          </button>
        </form>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block space-y-1.5">
            <span className="text-base font-bold">نصابی پروگرام (اختیاری)</span>
            <select
              value={programmeId}
              onChange={(e) => {
                setProgrammeId(e.target.value);
                setYear(1);
              }}
              className={field}
            >
              <option value="">بعد میں منتخب کروں گا</option>
              {programmes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.titleUr} ({p.durationYears} سال)
                </option>
              ))}
            </select>
          </label>
          {programme && (
            <label className="block space-y-1.5">
              <span className="text-base font-bold">تعلیمی آغاز</span>
              <select value={year} onChange={(e) => setYear(Number(e.target.value))} className={field}>
                {programme.years.map((y) => (
                  <option key={y.number} value={y.number}>
                    {y.titleUr}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="block space-y-1.5">
            <span className="text-base font-bold">تعلیمی ترجیحات (اختیاری)</span>
            <textarea
              rows={3}
              value={preferences}
              onChange={(e) => setPreferences(e.target.value)}
              placeholder="مثلاً: صبح کا مطالعہ، آہستہ آہستہ، پہلے صرف مذہبی علوم…"
              className={`${field} leading-8`}
            />
          </label>
          {error && (
            <p role="alert" className="rounded-md bg-danger/10 px-4 py-2 text-base text-danger">
              {error}
            </p>
          )}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="rounded-md border border-line px-5 py-2.5 text-base hover:bg-surface-alt"
            >
              واپس
            </button>
            <button
              type="submit"
              disabled={busy}
              className="flex-1 rounded-md bg-primary px-5 py-2.5 text-base font-bold text-on-primary transition-colors hover:bg-primary-soft disabled:opacity-50"
            >
              {busy ? "…اکاؤنٹ بن رہا ہے" : "اکاؤنٹ بنائیے"}
            </button>
          </div>
        </form>
      )}

      <p className="mt-4 text-center text-sm text-ink-muted">
        پہلے سے اکاؤنٹ ہے؟{" "}
        <Link href="/login" className="font-bold text-accent hover:underline">
          داخل ہوں
        </Link>
      </p>
    </div>
  );
}
