"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { pickName, pickTitle, type AppLocale } from "@/i18n/content";
import { apiErrorMessage } from "@/lib/api-error";

/**
 * Year editor (Prompt 5 — curriculum management interface): edits a year's
 * objectives, revision units, exam structure, hours and completion criteria,
 * plus each subject mapping's objectives, hours and assessment — through the
 * real admin APIs (PUT /api/admin/curriculum/years, PATCH .../mappings).
 * Interface labels localised; the Urdu record fields stay RTL content
 * surfaces.
 */

export interface MappingRow {
  id: string;
  subjectNameUr: string;
  subjectNameEn?: string | null;
  objectivesUr: string | null;
  learningHours: number | null;
  assessmentRequirementsUr: string | null;
  bookListUr: string;
}

export function YearEditor({
  year,
  mappings,
}: {
  year: {
    id: string;
    yearNumber: number;
    titleUr: string;
    titleEn?: string | null;
    objectivesUr: string | null;
    revisionUnitsUr: string | null;
    examinationsUr: string | null;
    completionCriteriaUr: string | null;
    totalLearningHours: number | null;
  };
  mappings: MappingRow[];
}) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("admin.curriculum.yearEditor");
  const tCommon = useTranslations("admin.common");
  const tErrors = useTranslations("errors");
  const [fields, setFields] = useState({
    objectivesUr: year.objectivesUr ?? "",
    revisionUnitsUr: year.revisionUnitsUr ?? "",
    examinationsUr: year.examinationsUr ?? "",
    completionCriteriaUr: year.completionCriteriaUr ?? "",
    totalLearningHours: year.totalLearningHours ?? 0,
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [mappingEdits, setMappingEdits] = useState<
    Record<string, { objectivesUr: string; learningHours: number; assessmentRequirementsUr: string }>
  >({});
  const [mappingSaved, setMappingSaved] = useState<string | null>(null);

  const saveYear = async () => {
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      const res = await fetch("/api/admin/curriculum/years", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: year.id, ...fields, totalLearningHours: Number(fields.totalLearningHours) || undefined }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(apiErrorMessage(data) ?? tErrors("network"));
        return;
      }
      setSaved(true);
    } catch {
      setError(tErrors("network"));
    } finally {
      setSaving(false);
    }
  };

  const saveMapping = async (mappingId: string) => {
    const edit = mappingEdits[mappingId];
    if (!edit) return;
    setError(null);
    try {
      const res = await fetch("/api/admin/curriculum/mappings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: mappingId,
          objectivesUr: edit.objectivesUr,
          learningHours: Number(edit.learningHours) || undefined,
          assessmentRequirementsUr: edit.assessmentRequirementsUr,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(apiErrorMessage(data) ?? tErrors("network"));
        return;
      }
      setMappingSaved(mappingId);
    } catch {
      setError(tErrors("network"));
    }
  };

  const label = "block text-sm font-bold";
  const input =
    "w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base leading-7 focus:border-primary focus:outline-none";
  const urduInput = `${input} font-urdu`;

  return (
    <article className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-line/70 pb-3">
        <h3 className="text-lg font-bold text-primary">
          {year.yearNumber}
          {locale === "ur" ? "۔ " : ". "}
          {pickTitle(locale, year)}
        </h3>
        <div className="flex items-center gap-2">
          {saved && <span className="text-sm text-success">{tCommon("savedMark")}</span>}
          <button
            onClick={saveYear}
            disabled={saving}
            className="rounded-md bg-primary px-4 py-1.5 text-sm font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50"
          >
            {saving ? t("saving") : t("saveYear")}
          </button>
        </div>
      </header>

      {error && (
        <p role="alert" className="mb-3 rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        <label className="space-y-1 md:col-span-2">
          <span className={label}>{t("objectives")}</span>
          <textarea
            rows={2}
            dir="rtl"
            lang="ur"
            className={urduInput}
            value={fields.objectivesUr}
            onChange={(e) => setFields((f) => ({ ...f, objectivesUr: e.target.value }))}
          />
        </label>
        <label className="space-y-1">
          <span className={label}>{t("revisionUnits")}</span>
          <textarea
            rows={2}
            dir="rtl"
            lang="ur"
            className={urduInput}
            value={fields.revisionUnitsUr}
            onChange={(e) => setFields((f) => ({ ...f, revisionUnitsUr: e.target.value }))}
          />
        </label>
        <label className="space-y-1">
          <span className={label}>{t("examinations")}</span>
          <textarea
            rows={2}
            dir="rtl"
            lang="ur"
            className={urduInput}
            value={fields.examinationsUr}
            onChange={(e) => setFields((f) => ({ ...f, examinationsUr: e.target.value }))}
          />
        </label>
        <label className="space-y-1">
          <span className={label}>{t("completionCriteria")}</span>
          <textarea
            rows={2}
            dir="rtl"
            lang="ur"
            className={urduInput}
            value={fields.completionCriteriaUr}
            onChange={(e) => setFields((f) => ({ ...f, completionCriteriaUr: e.target.value }))}
          />
        </label>
        <label className="space-y-1">
          <span className={label}>{t("totalHours")}</span>
          <input
            type="number"
            min={1}
            className={input}
            value={fields.totalLearningHours}
            onChange={(e) => setFields((f) => ({ ...f, totalLearningHours: Number(e.target.value) }))}
          />
        </label>
      </div>

      {/* Subject mappings */}
      <h4 className="mb-2 mt-5 text-sm font-bold text-ink">
        {t("mappingsHeading", { count: mappings.length })}
      </h4>
      <div className="space-y-3">
        {mappings.map((m) => {
          const edit = mappingEdits[m.id] ?? {
            objectivesUr: m.objectivesUr ?? "",
            learningHours: m.learningHours ?? 0,
            assessmentRequirementsUr: m.assessmentRequirementsUr ?? "",
          };
          return (
            <div key={m.id} className="rounded-md border border-line/70 bg-surface-alt/40 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-primary">
                  {pickName(locale, { nameUr: m.subjectNameUr, nameEn: m.subjectNameEn })}
                </span>
                <div className="flex items-center gap-2">
                  {mappingSaved === m.id && (
                    <span className="text-xs text-success">{tCommon("savedMark")}</span>
                  )}
                  <button
                    onClick={() => saveMapping(m.id)}
                    className="rounded-md border border-primary/40 px-3 py-1 text-xs font-bold text-primary hover:bg-primary/5"
                  >
                    {t("saveMapping")}
                  </button>
                </div>
              </div>
              {m.bookListUr && (
                <p className="mt-1 text-xs leading-6 text-ink-muted">
                  {t("booksPrefix")}
                  <span dir="rtl" lang="ur" className="font-urdu">{m.bookListUr}</span>
                </p>
              )}
              <div className="mt-2 grid gap-2 md:grid-cols-2">
                <label className="space-y-1 md:col-span-2">
                  <span className="text-xs font-bold">{t("objectivesShort")}</span>
                  <textarea
                    rows={2}
                    dir="rtl"
                    lang="ur"
                    className="w-full rounded-md border border-line bg-surface-raised px-2.5 py-1.5 font-urdu text-sm leading-7 focus:border-primary focus:outline-none"
                    value={edit.objectivesUr}
                    onChange={(e) =>
                      setMappingEdits((s) => ({ ...s, [m.id]: { ...edit, objectivesUr: e.target.value } }))
                    }
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-bold">{t("hours")}</span>
                  <input
                    type="number"
                    min={1}
                    className="w-full rounded-md border border-line bg-surface-raised px-2.5 py-1.5 text-sm focus:border-primary focus:outline-none"
                    value={edit.learningHours}
                    onChange={(e) =>
                      setMappingEdits((s) => ({
                        ...s,
                        [m.id]: { ...edit, learningHours: Number(e.target.value) },
                      }))
                    }
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-bold">{t("assessment")}</span>
                  <input
                    type="text"
                    dir="rtl"
                    lang="ur"
                    className="w-full rounded-md border border-line bg-surface-raised px-2.5 py-1.5 font-urdu text-sm focus:border-primary focus:outline-none"
                    value={edit.assessmentRequirementsUr}
                    onChange={(e) =>
                      setMappingEdits((s) => ({
                        ...s,
                        [m.id]: { ...edit, assessmentRequirementsUr: e.target.value },
                      }))
                    }
                  />
                </label>
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
}
