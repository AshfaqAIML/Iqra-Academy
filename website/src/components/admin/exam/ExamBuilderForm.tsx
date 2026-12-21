"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { apiErrorMessage } from "@/lib/api-error";
import { pickName, pickTitle, type AppLocale } from "@/i18n/content";
import {
  EXAMINATION_SCOPES,
  QUESTION_TYPES,
  questionMarksFor,
} from "@/lib/constants/assessment";

/**
 * Examination builder (exam CMS §2) — PUT /api/admin/exams. All configuration
 * fields (scope, slug, time/marks/pass, attempts, shuffle flags), the
 * APPROVED-questions picker (filter + multi-select) with a per-question marks
 * editor; the marks total is compared with the total marks and the passing
 * score is enforced to stay ≤ total marks (client side; the API re-checks).
 */

export interface PickableQuestion {
  id: string;
  bodyUr: string;
  type: string;
  difficultyLevel: number;
  subjectName: string | null;
  chapterTitle: string | null;
}

export interface ExamBuilderFormProps {
  approvedQuestions: PickableQuestion[];
  subjects: { id: string; nameUr: string; nameEn: string }[];
  programmes: { id: string; titleUr: string; titleEn: string }[];
  years: { id: string; titleUr: string; titleEn: string | null; programId: string }[];
  books: {
    id: string;
    titleUr: string;
    titleEn: string | null;
    chapters: { id: string; orderIndex: number; titleUr: string }[];
    lessons: { id: string; titleUr: string; chapterId: string | null }[];
    modules: { id: string; titleUr: string }[];
  }[];
}

type Scope = (typeof EXAMINATION_SCOPES)[number];

export function ExamBuilderForm({ approvedQuestions, subjects, programmes, years, books }: ExamBuilderFormProps) {
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const t = useTranslations("admin.exams.builder");
  const tCommon = useTranslations("admin.common");
  const tTypes = useTranslations("admin.common.questionTypes");
  const tErrors = useTranslations("errors");

  const [scope, setScope] = useState<Scope>("CHAPTER");
  const [titleUr, setTitleUr] = useState("");
  const [slug, setSlug] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [programmeId, setProgrammeId] = useState("");
  const [academicYearId, setAcademicYearId] = useState("");
  const [bookId, setBookId] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [lessonId, setLessonId] = useState("");
  const [moduleId, setModuleId] = useState("");
  const [yearId, setYearId] = useState("");
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(30);
  const [totalMarks, setTotalMarks] = useState(20);
  const [passingScore, setPassingScore] = useState(10);
  const [maxAttempts, setMaxAttempts] = useState(0);
  const [retakePolicyUr, setRetakePolicyUr] = useState("");
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [shuffleOptions, setShuffleOptions] = useState(true);
  const [selected, setSelected] = useState<string[]>([]);
  const [marks, setMarks] = useState<Record<string, string>>({});
  const [filterSubject, setFilterSubject] = useState("");
  const [filterChapter, setFilterChapter] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterDifficulty, setFilterDifficulty] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const yearsForProgramme = useMemo(
    () => (programmeId ? years.filter((y) => y.programId === programmeId) : years),
    [programmeId, years],
  );
  const difficultyLabels = useMemo(
    () =>
      Object.fromEntries(
        ([1, 2, 3, 4, 5] as const).map((n) => [n, tCommon(`difficultyLevel.${n}`)]),
      ) as Record<number, string>,
    [tCommon],
  );

  const filteredQuestions = useMemo(
    () =>
      approvedQuestions.filter(
        (q) =>
          (!filterSubject || q.subjectName === filterSubject) &&
          (!filterChapter || q.chapterTitle === filterChapter) &&
          (!filterType || q.type === filterType) &&
          (!filterDifficulty || String(q.difficultyLevel) === filterDifficulty),
      ),
    [approvedQuestions, filterSubject, filterChapter, filterType, filterDifficulty],
  );

  const chapterOptions = useMemo(
    () => [...new Set(approvedQuestions.map((q) => q.chapterTitle).filter(Boolean))] as string[],
    [approvedQuestions],
  );

  const computedMarks = useMemo(
    () => questionMarksFor(selected, totalMarks, undefined),
    [selected, totalMarks],
  );
  const marksSum = selected.reduce((sum, id) => {
    const explicit = marks[id];
    return sum + (explicit && Number(explicit) >= 1 ? Number(explicit) : computedMarks[id] ?? 1);
  }, 0);
  const anyExplicit = Object.values(marks).some((v) => v !== "" && Number(v) >= 1);
  const passingExceeds = passingScore > totalMarks;

  const toggle = (id: string) =>
    setSelected((rows) => (rows.includes(id) ? rows.filter((r) => r !== id) : [...rows, id]));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const explicitMarks: Record<string, number> = {};
      for (const [id, value] of Object.entries(marks)) {
        if (value !== "" && Number(value) >= 1) explicitMarks[id] = Number(value);
      }
      const res = await fetch("/api/admin/exams", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scope,
          ...(scope === "LESSON" && lessonId ? { lessonId } : {}),
          ...(scope === "CHAPTER" && chapterId ? { chapterId } : {}),
          ...(scope === "MODULE" && moduleId ? { moduleId } : {}),
          ...(scope === "SUBJECT" && subjectId ? { subjectId } : {}),
          ...(scope === "BOOK" && bookId ? { bookId } : {}),
          ...(scope === "YEAR" && yearId ? { academicYearId: yearId } : {}),
          ...(scope === "FINAL" && programmeId ? { curriculumProgramId: programmeId } : {}),
          ...(scope !== "SUBJECT" && subjectId ? { subjectId } : {}),
          ...(scope !== "YEAR" && academicYearId ? { academicYearId } : {}),
          titleUr,
          ...(slug.trim() ? { slug: slug.trim() } : {}),
          timeLimitMinutes: Number(timeLimitMinutes),
          totalMarks: Number(totalMarks),
          passingScore: Number(passingScore),
          ...(retakePolicyUr.trim() ? { retakePolicyUr } : {}),
          maxAttempts: Number(maxAttempts),
          shuffleQuestions,
          shuffleOptions,
          questionIds: selected,
          ...(anyExplicit ? { marks: explicitMarks } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(apiErrorMessage(data) ?? tErrors("network"));
        return;
      }
      setSuccess(t("success"));
      setTitleUr("");
      setSlug("");
      setRetakePolicyUr("");
      setSelected([]);
      setMarks({});
      router.refresh();
    } catch {
      setError(tErrors("network"));
    } finally {
      setBusy(false);
    }
  };

  const input =
    "w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base leading-7 focus:border-primary focus:outline-none";
  const label = "block text-sm font-bold";

  return (
    <section className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
      <h2 className="text-lg font-bold text-primary">{t("title")}</h2>
      <form className="mt-3 grid gap-3 md:grid-cols-3" onSubmit={submit}>
        <label className="space-y-1">
          <span className={label}>{t("scope")}</span>
          <select
            required
            className={input}
            value={scope}
            onChange={(e) => setScope(e.target.value as Scope)}
          >
            {EXAMINATION_SCOPES.map((s) => (
              <option key={s} value={s}>
                {tCommon(`examScope.${s}`)}
              </option>
            ))}
          </select>
        </label>
        <p className="self-end text-xs text-ink-muted md:col-span-2">{t("scopeHint")}</p>

        {/* scope target selectors */}
        {scope === "LESSON" && (
          <label className="space-y-1 md:col-span-2">
            <span className={label}>{t("target")}</span>
            <select
              required
              className={input}
              value={lessonId}
              onChange={(e) => setLessonId(e.target.value)}
            >
              <option value="">{tCommon("selectPrompt")}</option>
              {books.flatMap((b) =>
                b.lessons.map((l) => (
                  <option key={l.id} value={l.id}>
                    {b.titleUr} — {l.titleUr}
                  </option>
                )),
              )}
            </select>
          </label>
        )}
        {scope === "CHAPTER" && (
          <label className="space-y-1 md:col-span-2">
            <span className={label}>{t("target")}</span>
            <select
              required
              className={input}
              value={chapterId}
              onChange={(e) => setChapterId(e.target.value)}
            >
              <option value="">{tCommon("selectPrompt")}</option>
              {books.flatMap((b) =>
                b.chapters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {b.titleUr} — {c.orderIndex}. {c.titleUr}
                  </option>
                )),
              )}
            </select>
          </label>
        )}
        {scope === "MODULE" && (
          <label className="space-y-1 md:col-span-2">
            <span className={label}>{t("target")}</span>
            <select required className={input} value={moduleId} onChange={(e) => setModuleId(e.target.value)}>
              <option value="">{tCommon("selectPrompt")}</option>
              {books.flatMap((b) =>
                b.modules.map((m) => (
                  <option key={m.id} value={m.id}>
                    {b.titleUr} — {m.titleUr}
                  </option>
                )),
              )}
            </select>
          </label>
        )}
        {(scope === "SUBJECT" || scope === "CHAPTER" || scope === "LESSON" || scope === "MODULE" || scope === "BOOK") && (
          <label className="space-y-1">
            <span className={label}>{scope === "SUBJECT" ? t("subjectRequired") : t("subjectOptional")}</span>
            <select
              required={scope === "SUBJECT"}
              className={input}
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
            >
              <option value="">{tCommon("selectPrompt")}</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {pickName(locale, s)}
                </option>
              ))}
            </select>
          </label>
        )}
        {scope === "BOOK" && (
          <label className="space-y-1 md:col-span-2">
            <span className={label}>{t("target")}</span>
            <select required className={input} value={bookId} onChange={(e) => setBookId(e.target.value)}>
              <option value="">{tCommon("selectPrompt")}</option>
              {books.map((b) => (
                <option key={b.id} value={b.id}>
                  {pickTitle(locale, b)}
                </option>
              ))}
            </select>
          </label>
        )}
        {scope === "YEAR" && (
          <label className="space-y-1 md:col-span-2">
            <span className={label}>{t("target")}</span>
            <select required className={input} value={yearId} onChange={(e) => setYearId(e.target.value)}>
              <option value="">{tCommon("selectPrompt")}</option>
              {years.map((y) => (
                <option key={y.id} value={y.id}>
                  {pickTitle(locale, y)}
                </option>
              ))}
            </select>
          </label>
        )}
        {scope === "FINAL" && (
          <label className="space-y-1 md:col-span-2">
            <span className={label}>{t("target")}</span>
            <select required className={input} value={programmeId} onChange={(e) => setProgrammeId(e.target.value)}>
              <option value="">{tCommon("selectPrompt")}</option>
              {programmes.map((p) => (
                <option key={p.id} value={p.id}>
                  {pickTitle(locale, p)}
                </option>
              ))}
            </select>
          </label>
        )}
        {scope !== "YEAR" && (
          <label className="space-y-1">
            <span className={label}>{t("academicYear")}</span>
            <select className={input} value={academicYearId} onChange={(e) => setAcademicYearId(e.target.value)}>
              <option value="">{tCommon("noneOption")}</option>
              {yearsForProgramme.map((y) => (
                <option key={y.id} value={y.id}>
                  {pickTitle(locale, y)}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="space-y-1 md:col-span-3">
          <span className={label}>{t("titleUr")}</span>
          <input
            required
            minLength={3}
            dir="rtl"
            lang="ur"
            className={`${input} font-urdu`}
            value={titleUr}
            onChange={(e) => setTitleUr(e.target.value)}
          />
        </label>

        <label className="space-y-1">
          <span className={label}>{t("slug")}</span>
          <input
            dir="ltr"
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            placeholder="mizan-as-sarf-01"
            className={input}
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
          />
        </label>
        <label className="space-y-1">
          <span className={label}>{t("timeLimit")}</span>
          <input
            required
            type="number"
            min={1}
            max={600}
            className={input}
            value={timeLimitMinutes}
            onChange={(e) => setTimeLimitMinutes(Number(e.target.value))}
          />
        </label>
        <label className="space-y-1">
          <span className={label}>{t("totalMarks")}</span>
          <input
            required
            type="number"
            min={1}
            max={1000}
            className={input}
            value={totalMarks}
            onChange={(e) => setTotalMarks(Number(e.target.value))}
          />
        </label>
        <label className="space-y-1">
          <span className={label}>{t("passingScore")}</span>
          <input
            required
            type="number"
            min={1}
            max={1000}
            className={`${input} ${passingExceeds ? "border-danger" : ""}`}
            value={passingScore}
            onChange={(e) => setPassingScore(Number(e.target.value))}
          />
        </label>
        <label className="space-y-1">
          <span className={label}>{t("maxAttempts")}</span>
          <input
            required
            type="number"
            min={0}
            max={100}
            className={input}
            value={maxAttempts}
            onChange={(e) => setMaxAttempts(Number(e.target.value))}
          />
          <span className="block text-xs text-ink-muted">{t("maxAttemptsHint")}</span>
        </label>
        <label className="space-y-1 md:col-span-3">
          <span className={label}>{t("retakePolicy")}</span>
          <input
            dir="rtl"
            lang="ur"
            className={`${input} font-urdu`}
            value={retakePolicyUr}
            onChange={(e) => setRetakePolicyUr(e.target.value)}
          />
        </label>

        <div className="flex flex-wrap gap-4 md:col-span-3">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={shuffleQuestions}
              onChange={(e) => setShuffleQuestions(e.target.checked)}
            />
            <span>{t("shuffleQuestions")}</span>
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={shuffleOptions}
              onChange={(e) => setShuffleOptions(e.target.checked)}
            />
            <span>{t("shuffleOptions")}</span>
          </label>
        </div>

        {/* question picker */}
        <fieldset className="md:col-span-3 rounded-md border border-line p-4">
          <legend className="px-1 text-sm font-bold">{t("picker")}</legend>
          {approvedQuestions.length === 0 ? (
            <p className="mt-2 rounded-md bg-warning/10 px-3 py-2 text-sm text-warning">{t("pickerEmpty")}</p>
          ) : (
            <>
              <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                <label className="space-y-1">
                  <span className="block text-xs font-bold text-ink-muted">{t("filterSubject")}</span>
                  <select
                    className={input}
                    value={filterSubject}
                    onChange={(e) => setFilterSubject(e.target.value)}
                  >
                    <option value="">{tCommon("allOption")}</option>
                    {[...new Set(approvedQuestions.map((q) => q.subjectName).filter(Boolean))].map((name) => (
                      <option key={name} value={name as string}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="block text-xs font-bold text-ink-muted">{t("filterChapter")}</span>
                  <select
                    className={input}
                    value={filterChapter}
                    onChange={(e) => setFilterChapter(e.target.value)}
                  >
                    <option value="">{tCommon("allOption")}</option>
                    {chapterOptions.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="block text-xs font-bold text-ink-muted">{t("filterType")}</span>
                  <select className={input} value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                    <option value="">{tCommon("allOption")}</option>
                    {QUESTION_TYPES.map((qt) => (
                      <option key={qt} value={qt}>
                        {tTypes(qt)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="block text-xs font-bold text-ink-muted">{t("filterDifficulty")}</span>
                  <select
                    className={input}
                    value={filterDifficulty}
                    onChange={(e) => setFilterDifficulty(e.target.value)}
                  >
                    <option value="">{tCommon("allOption")}</option>
                    {([1, 2, 3, 4, 5] as const).map((n) => (
                      <option key={n} value={n}>
                        {difficultyLabels[n]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <p className="mt-3 text-sm font-bold">
                {t("selected", { count: selected.length })} ·{" "}
                <span className={marksSum !== totalMarks ? "text-warning" : "text-success"}>
                  {t("marksSum", { sum: marksSum, total: totalMarks })}
                </span>
              </p>

              <ul className="mt-2 max-h-72 space-y-1.5 overflow-y-auto pe-1">
                {filteredQuestions.map((q) => {
                  const isSelected = selected.includes(q.id);
                  return (
                    <li
                      key={q.id}
                      className={`rounded-md border px-3 py-2 ${isSelected ? "border-primary bg-primary/5" : "border-line"}`}
                    >
                      <label className="flex items-start gap-2.5">
                        <input
                          type="checkbox"
                          className="mt-1.5"
                          checked={isSelected}
                          onChange={() => toggle(q.id)}
                        />
                        <span className="min-w-0 flex-1">
                          <span dir="rtl" lang="ur" className="block font-urdu text-sm">
                            {q.bodyUr}
                          </span>
                          <span className="mt-0.5 block text-xs text-ink-muted">
                            {q.subjectName ?? "—"} · {tTypes(q.type as (typeof QUESTION_TYPES)[number])} ·{" "}
                            {difficultyLabels[q.difficultyLevel]}
                          </span>
                        </span>
                      </label>
                      {isSelected && (
                        <label className="mt-2 flex items-center gap-2 text-xs">
                          <span className="text-ink-muted">{t("marksEditor")}</span>
                          <input
                            type="number"
                            min={1}
                            max={1000}
                            className="w-24 rounded border border-line bg-surface-raised px-2 py-1"
                            placeholder={String(computedMarks[q.id] ?? 1)}
                            value={marks[q.id] ?? ""}
                            onChange={(e) => setMarks((m) => ({ ...m, [q.id]: e.target.value }))}
                          />
                        </label>
                      )}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </fieldset>

        {passingExceeds && (
          <p role="alert" className="md:col-span-3 rounded-md bg-danger/10 px-3 py-2 text-sm font-bold text-danger">
            {t("invalidPassing")}
          </p>
        )}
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
            disabled={busy || selected.length === 0 || passingExceeds}
            className="rounded-md bg-primary px-5 py-2 font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50"
          >
            {t("submit")}
          </button>
        </div>
      </form>
    </section>
  );
}
