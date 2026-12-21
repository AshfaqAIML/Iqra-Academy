"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { pickName, pickTitle } from "@/i18n/content";
import type { AppLocale } from "@/i18n/content";
import { useRouter } from "@/i18n/navigation";
import { apiErrorMessage } from "@/lib/api-error";

/**
 * Curriculum creation forms (Prompt 6 §2): stage, year, class,
 * subject-to-year assignment, book-to-subject assignment and prerequisites —
 * all through the real admin APIs. Existing rows are never silently
 * overwritten (duplicate errors surface from the API). Interface labels are
 * localised; the Urdu record fields remain RTL content surfaces.
 */

export interface FormYear {
  id: string;
  yearNumber: number;
  titleUr: string;
  titleEn?: string | null;
  stageId: string | null;
  mappings: { id: string; subjectId: string; subjectNameUr: string; subjectNameEn?: string | null }[];
}
export interface FormStage {
  id: string;
  stageKey: string;
  titleUr: string;
  titleEn?: string | null;
}
export interface FormSubject {
  id: string;
  nameUr: string;
  nameEn?: string | null;
}
export interface FormBook {
  id: string;
  titleUr: string;
  titleEn?: string | null;
}

type Tab = "stage" | "year" | "class" | "subject" | "book" | "prereq";

const STAGE_KEYS = ["PREPARATORY", "PRIMARY", "SECONDARY", "ALIMIYYAH", "FAZILAT"] as const;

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
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const t = useTranslations("admin.curriculum.form");
  const tCommon = useTranslations("admin.common");
  const tErrors = useTranslations("errors");
  const tabs: { key: Tab; label: string }[] = [
    { key: "stage", label: t("tabs.stage") },
    { key: "year", label: t("academicYear") },
    { key: "class", label: t("tabs.class") },
    { key: "subject", label: t("tabs.subject") },
    { key: "book", label: tCommon("bookLabel") },
    { key: "prereq", label: t("tabs.prereq") },
  ];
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
  // Prompt 11 — mapping-owned chapter coverage (loaded per selected book).
  const [bookChapters, setBookChapters] = useState<
    { id: string; orderIndex: number; titleAr?: string | null; titleUr: string }[]
  >([]);
  const [selectedChapters, setSelectedChapters] = useState<string[]>([]);
  const [lessonsPolicy, setLessonsPolicy] = useState("");
  const [chaptersBusy, setChaptersBusy] = useState(false);
  const [prereq, setPrereq] = useState({ mappingId: "", prerequisiteMappingId: "", noteUr: "" });

  const allMappings = years.flatMap((y) =>
    y.mappings.map((m) => ({
      ...m,
      yearLabel: t("mappingOption", {
        number: y.yearNumber,
        subject: pickName(locale, { nameUr: m.subjectNameUr, nameEn: m.subjectNameEn }),
      }),
    })),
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
        setError(apiErrorMessage(data) ?? tErrors("network"));
        return;
      }
      setSuccess(successMessage);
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

      {tab === "stage" && (
        <form
          className="mt-4 grid gap-3 md:grid-cols-3"
          onSubmit={(e) => {
            e.preventDefault();
            call(
              "/api/admin/curriculum/stages",
              "POST",
              { programId, ...stage, orderIndex: stages.length + 1 },
              t("success.stage"),
            );
          }}
        >
          <label className="space-y-1">
            <span className={label}>{t("fields.stageKey")}</span>
            <select
              className={input}
              value={stage.stageKey}
              onChange={(e) => setStage((s) => ({ ...s, stageKey: e.target.value }))}
            >
              {STAGE_KEYS.map((k) => (
                <option key={k} value={k}>
                  {t(`stages.${k}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>{t("fields.titleUr")}</span>
            <input
              required
              minLength={3}
              dir="rtl"
              lang="ur"
              className={urduInput}
              value={stage.titleUr}
              onChange={(e) => setStage((s) => ({ ...s, titleUr: e.target.value }))}
            />
          </label>
          <label className="space-y-1 md:col-span-1">
            <span className={label}>{t("fields.description")}</span>
            <input
              dir="rtl"
              lang="ur"
              className={urduInput}
              value={stage.descriptionUr}
              onChange={(e) => setStage((s) => ({ ...s, descriptionUr: e.target.value }))}
            />
          </label>
          <div className="md:col-span-3">
            <button disabled={busy} className="rounded-md bg-primary px-5 py-2 font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50">
              {t("buttons.createStage")}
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
              t("success.year"),
            );
          }}
        >
          <label className="space-y-1">
            <span className={label}>{t("fields.yearNumber")}</span>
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
            <span className={label}>{t("fields.title")}</span>
            <input
              required
              minLength={2}
              dir="rtl"
              lang="ur"
              className={urduInput}
              value={year.titleUr}
              onChange={(e) => setYear((y) => ({ ...y, titleUr: e.target.value }))}
            />
          </label>
          <label className="space-y-1">
            <span className={label}>{t("fields.stage")}</span>
            <select
              className={input}
              value={year.stageId}
              onChange={(e) => setYear((y) => ({ ...y, stageId: e.target.value }))}
            >
              <option value="">{tCommon("noneOption")}</option>
              {stages.map((s) => (
                <option key={s.id} value={s.id}>
                  {pickTitle(locale, s)}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>{t("fields.focus")}</span>
            <input
              dir="rtl"
              lang="ur"
              className={urduInput}
              value={year.focusUr}
              onChange={(e) => setYear((y) => ({ ...y, focusUr: e.target.value }))}
            />
          </label>
          <div className="md:col-span-4">
            <button disabled={busy} className="rounded-md bg-primary px-5 py-2 font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50">
              {t("buttons.createYear")}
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
              t("success.class"),
            );
          }}
        >
          <label className="space-y-1">
            <span className={label}>{t("academicYear")}</span>
            <select
              required
              className={input}
              value={cls.academicYearId}
              onChange={(e) => setCls((c) => ({ ...c, academicYearId: e.target.value }))}
            >
              <option value="">{tCommon("selectPrompt")}</option>
              {years.map((y) => (
                <option key={y.id} value={y.id}>
                  {y.yearNumber}. {pickTitle(locale, y)}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>{t("fields.className")}</span>
            <input
              required
              minLength={2}
              dir="rtl"
              lang="ur"
              className={urduInput}
              value={cls.nameUr}
              onChange={(e) => setCls((c) => ({ ...c, nameUr: e.target.value }))}
            />
          </label>
          <label className="space-y-1">
            <span className={label}>{t("fields.section")}</span>
            <input
              className={input}
              value={cls.sectionLabel}
              onChange={(e) => setCls((c) => ({ ...c, sectionLabel: e.target.value }))}
            />
          </label>
          <div className="md:col-span-3">
            <button disabled={busy} className="rounded-md bg-primary px-5 py-2 font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50">
              {t("buttons.createClass")}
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
              t("success.subject"),
            );
          }}
        >
          <label className="space-y-1">
            <span className={label}>{t("academicYear")}</span>
            <select
              required
              className={input}
              value={mapping.academicYearId}
              onChange={(e) => setMapping((m) => ({ ...m, academicYearId: e.target.value }))}
            >
              <option value="">{tCommon("selectPrompt")}</option>
              {years.map((y) => (
                <option key={y.id} value={y.id}>
                  {y.yearNumber}. {pickTitle(locale, y)}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>{tCommon("subjectLabel")}</span>
            <select
              required
              className={input}
              value={mapping.subjectId}
              onChange={(e) => setMapping((m) => ({ ...m, subjectId: e.target.value }))}
            >
              <option value="">{tCommon("selectPrompt")}</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {pickName(locale, s)}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 md:col-span-2">
            <span className={label}>{t("fields.objectivesUr")}</span>
            <textarea
              rows={2}
              dir="rtl"
              lang="ur"
              className={`${input} font-urdu`}
              value={mapping.objectivesUr}
              onChange={(e) => setMapping((m) => ({ ...m, objectivesUr: e.target.value }))}
            />
          </label>
          <label className="space-y-1">
            <span className={label}>{t("fields.learningHours")}</span>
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
            <span className={label}>{t("fields.assessment")}</span>
            <input
              dir="rtl"
              lang="ur"
              className={urduInput}
              value={mapping.assessmentRequirementsUr}
              onChange={(e) => setMapping((m) => ({ ...m, assessmentRequirementsUr: e.target.value }))}
            />
          </label>
          <div className="md:col-span-2">
            <button disabled={busy} className="rounded-md bg-primary px-5 py-2 font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50">
              {t("buttons.linkSubject")}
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
              {
                subjectMappingId: bookMap.mappingId,
                bookId: bookMap.bookId,
                objectivesUr: bookMap.scopeUr,
                chapterIds: selectedChapters,
                ...(lessonsPolicy ? { lessonsPolicyUr: lessonsPolicy } : {}),
              },
              t("success.book"),
            );
          }}
        >
          <label className="space-y-1">
            <span className={label}>{t("fields.subjectMapping")}</span>
            <select
              required
              className={input}
              value={bookMap.mappingId}
              onChange={(e) => setBookMap((b) => ({ ...b, mappingId: e.target.value }))}
            >
              <option value="">{tCommon("selectPrompt")}</option>
              {allMappings.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.yearLabel}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>{tCommon("bookLabel")}</span>
            <select
              required
              className={input}
              value={bookMap.bookId}
              onChange={(e) => {
                const bookId = e.target.value;
                setBookMap((b) => ({ ...b, bookId }));
                setSelectedChapters([]);
                setBookChapters([]);
                if (!bookId) return;
                setChaptersBusy(true);
                fetch(`/api/admin/books?bookId=${bookId}`)
                  .then((r) => r.json())
                  .then((data) => {
                    if (data.ok && data.data?.chapters) setBookChapters(data.data.chapters);
                  })
                  .catch(() => undefined)
                  .finally(() => setChaptersBusy(false));
              }}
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
            <span className={label}>{t("fields.scope")}</span>
            <input
              dir="rtl"
              lang="ur"
              className={urduInput}
              value={bookMap.scopeUr}
              onChange={(e) => setBookMap((b) => ({ ...b, scopeUr: e.target.value }))}
            />
          </label>
          {bookChapters.length > 0 && (
            <div className="md:col-span-3">
              <p className="text-sm font-bold text-ink">
                {t("fields.chapters")}{" "}
                <span className="font-normal text-ink-muted">
                  ({t("fields.chaptersSelected", { count: selectedChapters.length })})
                </span>
              </p>
              <ul className="mt-2 grid max-h-56 gap-1 overflow-y-auto rounded-md border border-line bg-surface-raised p-2 md:grid-cols-2">
                {bookChapters.map((c) => (
                  <li key={c.id}>
                    <label className="flex items-start gap-2 text-sm leading-6">
                      <input
                        type="checkbox"
                        className="mt-1.5"
                        checked={selectedChapters.includes(c.id)}
                        onChange={(e) =>
                          setSelectedChapters((list) =>
                            e.target.checked
                              ? [...list, c.id]
                              : list.filter((id) => id !== c.id),
                          )
                        }
                      />
                      <span className="font-urdu" dir="rtl" lang="ur">
                        {c.titleAr ? `${c.orderIndex}. ${c.titleAr} — ${c.titleUr}` : `${c.orderIndex}. ${c.titleUr}`}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
              <label className="mt-2 block space-y-1 md:w-2/3">
                <span className={label}>{t("fields.chaptersPolicy")}</span>
                <input
                  dir="rtl"
                  lang="ur"
                  className={urduInput}
                  value={lessonsPolicy}
                  placeholder="مثلاً: منتخب ابواب — عبادات کا پہلا سلسلہ"
                  onChange={(e) => setLessonsPolicy(e.target.value)}
                />
              </label>
            </div>
          )}
          {chaptersBusy && <p className="md:col-span-3 text-xs text-ink-muted">{t("fields.chaptersLoading")}</p>}
          <div className="md:col-span-3">
            <button disabled={busy} className="rounded-md bg-primary px-5 py-2 font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50">
              {t("buttons.assignBook")}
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
              t("success.prereq"),
            );
          }}
        >
          <label className="space-y-1">
            <span className={label}>{t("fields.prereqSubject")}</span>
            <select
              required
              className={input}
              value={prereq.mappingId}
              onChange={(e) => setPrereq((p) => ({ ...p, mappingId: e.target.value }))}
            >
              <option value="">{tCommon("selectPrompt")}</option>
              {allMappings.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.yearLabel}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className={label}>{t("fields.prereqPrerequisite")}</span>
            <select
              required
              className={input}
              value={prereq.prerequisiteMappingId}
              onChange={(e) => setPrereq((p) => ({ ...p, prerequisiteMappingId: e.target.value }))}
            >
              <option value="">{tCommon("selectPrompt")}</option>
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
            <span className={label}>{t("fields.note")}</span>
            <input
              dir="rtl"
              lang="ur"
              className={urduInput}
              value={prereq.noteUr}
              onChange={(e) => setPrereq((p) => ({ ...p, noteUr: e.target.value }))}
            />
          </label>
          <div className="md:col-span-3">
            <button disabled={busy} className="rounded-md bg-primary px-5 py-2 font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50">
              {t("buttons.savePrereq")}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
