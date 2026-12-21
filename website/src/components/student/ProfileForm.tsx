"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useState } from "react";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { apiErrorMessage, apiValidationIssue } from "@/lib/api-error";
import type { EnrolProgrammeOption } from "@/components/student/EnrollmentWidget";

/** Prompt 8 §1 — profile management: identity, language, theme, reading
 *  preferences, selected programme and learning preferences.
 *  Theme labels follow the themes module (Record like ThemeSwitcher.tsx);
 *  the language section shows the current interface language and switches
 *  it through the shared LanguageSwitcher (it also persists the profile's
 *  preferredLanguage for authenticated users). */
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
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const tThemes = useTranslations("themes");
  const tAuth = useTranslations("auth.register");
  const tErrors = useTranslations("errors");
  const [displayName, setDisplayName] = useState(initial.displayName);
  const [theme, setTheme] = useState(initial.theme);
  const [readingMode, setReadingMode] = useState(initial.readingMode);
  const [defaultProgramId, setDefaultProgramId] = useState(initial.defaultProgramId ?? "");
  const [studyPreferencesUr, setStudyPreferencesUr] = useState(initial.studyPreferencesUr ?? "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Themes module pattern (see ThemeSwitcher.tsx) — explicit Record lookup.
  const themeLabels: Record<string, string> = {
    emerald: tThemes("emerald.label"),
    navy: tThemes("navy.label"),
    parchment: tThemes("parchment.label"),
  };
  const THEME_OPTIONS = ["emerald", "navy", "parchment"] as const;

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
          theme,
          readingMode,
          ...(defaultProgramId ? { defaultProgramId } : {}),
          studyPreferencesUr,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        const issue = apiValidationIssue(data);
        setError(issue ? tAuth("invalid", { issue }) : (apiErrorMessage(data) ?? tErrors("network")));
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
      setMessage(t("saved"));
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
    <form onSubmit={save} className="space-y-5">
      <label className="block space-y-1.5">
        <span className="text-base font-bold">{t("displayName")}</span>
        <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} className={field} required />
      </label>

      <fieldset className="space-y-1.5">
        <legend className="text-base font-bold">{t("preferredLanguage")}</legend>
        <LanguageSwitcher authenticated />
        <p className="text-xs leading-6 text-ink-muted">{t("languageHint")}</p>
      </fieldset>

      <fieldset className="space-y-1.5">
        <legend className="text-base font-bold">{tCommon("theme")}</legend>
        <div className="flex flex-wrap gap-4">
          {THEME_OPTIONS.map((id) => (
            <label key={id} className="flex items-center gap-2">
              <input type="radio" name="ptheme" checked={theme === id} onChange={() => setTheme(id)} />
              {themeLabels[id]}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-1.5">
        <legend className="text-base font-bold">{t("readingMode")}</legend>
        <div className="flex gap-4">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="rmode"
              checked={readingMode === "day"}
              onChange={() => setReadingMode("day")}
            />
            {t("day")}
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="rmode"
              checked={readingMode === "night"}
              onChange={() => setReadingMode("night")}
            />
            {t("night")}
          </label>
        </div>
      </fieldset>

      <label className="block space-y-1.5">
        <span className="text-base font-bold">{t("defaultProgramme")}</span>
        <select value={defaultProgramId} onChange={(e) => setDefaultProgramId(e.target.value)} className={field}>
          <option value="">{t("noneOption")}</option>
          {programmes.map((p) => (
            <option key={p.id} value={p.id}>
              {p.titleUr}
            </option>
          ))}
        </select>
      </label>

      <label className="block space-y-1.5">
        <span className="text-base font-bold">{t("preferences")}</span>
        <textarea
          rows={4}
          value={studyPreferencesUr}
          onChange={(e) => setStudyPreferencesUr(e.target.value)}
          placeholder={t("preferencesPlaceholder")}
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
        {busy ? tCommon("saving") : t("saveChanges")}
      </button>
    </form>
  );
}
