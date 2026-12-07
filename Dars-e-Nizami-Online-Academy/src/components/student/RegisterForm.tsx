"use client";

import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { LOCALE_NAMES } from "@/i18n/routing";
import { useState } from "react";
import { apiErrorMessage, apiValidationIssue } from "@/lib/api-error";
import type { EnrolProgrammeOption } from "@/components/student/EnrollmentWidget";

/**
 * Prompt 8 §1–2 — registration with preferred language, selected programme,
 * academic starting level and learning preferences. Two steps, one request:
 * the account and the initial enrolment are created atomically. Registration
 * keeps the locale the user is browsing in (the i18n router prefixes the
 * current /ur|/en segment on the post-register push to /dashboard).
 */
export function RegisterForm({ programmes }: { programmes: readonly EnrolProgrammeOption[] }) {
  const router = useRouter();
  const t = useTranslations("auth.register");
  const tCommon = useTranslations("common");
  const tErrors = useTranslations("errors");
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
      setError(t("validationError"));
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
        const issue = apiValidationIssue(body);
        setError(issue ? t("invalid", { issue }) : (apiErrorMessage(body) ?? tErrors("network")));
        setStep(1);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError(tErrors("network"));
    } finally {
      setBusy(false);
    }
  };

  const field =
    "w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none";

  return (
    <div className="rounded-lg bg-surface-raised p-8 shadow-modal">
      <h1 className="text-2xl font-bold text-primary">{t("title")}</h1>
      <p className="mt-1 text-sm text-ink-muted">{t("lead")}</p>

      {/* step indicator — the arrow follows the reading direction */}
      <ol className="mt-4 flex items-center gap-2 text-xs text-ink-muted" aria-label={t("stepsAria")}>
        <li className={step === 1 ? "font-bold text-primary" : ""}>{t("stepAccount")}</li>
        <li aria-hidden>
          <span aria-hidden className="rtl:hidden">→</span>
          <span aria-hidden className="ltr:hidden">←</span>
        </li>
        <li className={step === 2 ? "font-bold text-primary" : ""}>{t("stepAcademic")}</li>
      </ol>

      {step === 1 ? (
        <form onSubmit={next} className="mt-6 space-y-4">
          <label className="block space-y-1.5">
            <span className="text-base font-bold">{t("displayName")}</span>
            <input type="text" required value={form.displayName} onChange={set("displayName")} className={field} />
          </label>
          <label className="block space-y-1.5">
            <span className="text-base font-bold">{t("email")}</span>
            <input type="email" required dir="ltr" value={form.email} onChange={set("email")} className={field} />
          </label>
          <label className="block space-y-1.5">
            <span className="text-base font-bold">{t("password")}</span>
            <input type="password" required dir="ltr" value={form.password} onChange={set("password")} className={field} />
            <span className="block text-xs text-ink-muted">{t("passwordHint")}</span>
          </label>
          <fieldset className="space-y-1.5">
            <legend className="text-base font-bold">{t("preferredLanguage")}</legend>
            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="lang"
                  value="ur"
                  checked={form.preferredLanguage === "ur"}
                  onChange={() => setForm((f) => ({ ...f, preferredLanguage: "ur" }))}
                />
                {LOCALE_NAMES.ur}
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="lang"
                  value="en"
                  checked={form.preferredLanguage === "en"}
                  onChange={() => setForm((f) => ({ ...f, preferredLanguage: "en" }))}
                />
                {LOCALE_NAMES.en}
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
            {t("next")}
          </button>
        </form>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block space-y-1.5">
            <span className="text-base font-bold">{t("programme")}</span>
            <select
              value={programmeId}
              onChange={(e) => {
                setProgrammeId(e.target.value);
                setYear(1);
              }}
              className={field}
            >
              <option value="">{t("programmeLater")}</option>
              {programmes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.titleUr} ({p.durationYears} {t("yearsUnit")})
                </option>
              ))}
            </select>
          </label>
          {programme && (
            <label className="block space-y-1.5">
              <span className="text-base font-bold">{t("startYear")}</span>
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
            <span className="text-base font-bold">{t("preferences")}</span>
            <textarea
              rows={3}
              value={preferences}
              onChange={(e) => setPreferences(e.target.value)}
              placeholder={t("preferencesPlaceholder")}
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
              {tCommon("back")}
            </button>
            <button
              type="submit"
              disabled={busy}
              className="flex-1 rounded-md bg-primary px-5 py-2.5 text-base font-bold text-on-primary transition-colors hover:bg-primary-soft disabled:opacity-50"
            >
              {busy ? t("creating") : t("createAccount")}
            </button>
          </div>
        </form>
      )}

      <p className="mt-4 text-center text-sm text-ink-muted">
        {t("haveAccount")}{" "}
        <Link href="/login" className="font-bold text-accent hover:underline">
          {t("loginLink")}
        </Link>
      </p>
    </div>
  );
}
