"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { apiErrorMessage } from "@/lib/api-error";
import { pickName, pickTitle, type AppLocale } from "@/i18n/content";
import {
  AUTO_GRADED_QUESTION_TYPES,
  QUESTION_TYPES,
} from "@/lib/constants/assessment";

/**
 * Question-bank creation form (exam CMS §1). Dynamic per-type fields follow
 * the ANSWER-SHAPE PROTOCOL:
 * - MCQ / TRUE_FALSE ......... options + correctAnswer {index}
 * - MULTI_SELECT ............. options + correctAnswer {indexes}
 * - FILL_BLANK / TRANSLATION_AR_UR / QURANIC_VOCABULARY ... correctAnswer {text}
 * - MATCHING .................. options carry matchingKey "L"/"R";
 *                               correctAnswer {pairs: Record<left, right>}
 * - descriptive types ......... gradingMode RUBRIC, no key — the grading
 *                               guidance is written into explanationUr.
 * Interface chrome is localised; Urdu/Arabic content inputs stay RTL.
 */

type OptionRow = {
  key: number;
  optionTextUr: string;
  optionTextAr: string;
  isCorrect: boolean;
  role: "L" | "R";
};

export interface QuestionCreateFormProps {
  subjects: { id: string; nameUr: string; nameEn: string }[];
  programmes: { id: string; titleUr: string; titleEn: string }[];
  years: { id: string; titleUr: string; titleEn: string | null; programId: string }[];
  books: {
    id: string;
    titleUr: string;
    titleEn: string | null;
    chapters: { id: string; orderIndex: number; titleUr: string }[];
    lessons: { id: string; titleUr: string; chapterId: string | null }[];
  }[];
}

let optionKeySeed = 0;
const nextKey = () => ++optionKeySeed;

function defaultOptions(type: string): OptionRow[] {
  if (type === "TRUE_FALSE") {
    return [
      { key: nextKey(), optionTextUr: "درست", optionTextAr: "", isCorrect: true, role: "L" },
      { key: nextKey(), optionTextUr: "غلط", optionTextAr: "", isCorrect: false, role: "L" },
    ];
  }
  if (type === "MCQ" || type === "MULTI_SELECT") {
    return Array.from({ length: 4 }, () => ({
      key: nextKey(), optionTextUr: "", optionTextAr: "", isCorrect: false, role: "L" as const,
    }));
  }
  if (type === "MATCHING") {
    return [
      { key: nextKey(), optionTextUr: "", optionTextAr: "", isCorrect: false, role: "L" },
      { key: nextKey(), optionTextUr: "", optionTextAr: "", isCorrect: false, role: "L" },
      { key: nextKey(), optionTextUr: "", optionTextAr: "", isCorrect: false, role: "R" },
      { key: nextKey(), optionTextUr: "", optionTextAr: "", isCorrect: false, role: "R" },
    ];
  }
  return [];
}

export function QuestionCreateForm({ subjects, programmes, years, books }: QuestionCreateFormProps) {
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const t = useTranslations("admin.questions.form");
  const tCommon = useTranslations("admin.common");
  const tTypes = useTranslations("admin.common.questionTypes");
  const tErrors = useTranslations("errors");

  const [type, setType] = useState<string>("MCQ");
  const [bodyUr, setBodyUr] = useState("");
  const [bodyAr, setBodyAr] = useState("");
  const [difficultyLevel, setDifficultyLevel] = useState(3);
  const [gradingMode, setGradingMode] = useState<"AUTO" | "RUBRIC">("AUTO");
  const [subjectId, setSubjectId] = useState("");
  const [programmeId, setProgrammeId] = useState("");
  const [yearId, setYearId] = useState("");
  const [bookId, setBookId] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [lessonId, setLessonId] = useState("");
  const [learningObjectiveUr, setLearningObjectiveUr] = useState("");
  const [explanationUr, setExplanationUr] = useState("");
  const [correctText, setCorrectText] = useState("");
  const [options, setOptions] = useState<OptionRow[]>(() => defaultOptions("MCQ"));
  const [pairs, setPairs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const isAutoType = AUTO_GRADED_QUESTION_TYPES.has(type);
  const isDescriptive = !isAutoType;
  const effectiveMode: "AUTO" | "RUBRIC" = isDescriptive ? "RUBRIC" : gradingMode;
  const isTextKeyType = type === "FILL_BLANK" || type === "TRANSLATION_AR_UR" || type === "QURANIC_VOCABULARY";
  const isChoiceType = type === "MCQ" || type === "TRUE_FALSE" || type === "MULTI_SELECT";

  const selectedBook = books.find((b) => b.id === bookId);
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

  const typeLabels = useMemo(
    () => Object.fromEntries(QUESTION_TYPES.map((qt) => [qt, tTypes(qt)])) as Record<string, string>,
    [tTypes],
  );

  const changeType = (next: string) => {
    setType(next);
    setOptions(defaultOptions(next));
    setPairs({});
    setCorrectText("");
    if (!AUTO_GRADED_QUESTION_TYPES.has(next)) setGradingMode("RUBRIC");
  };

  const updateOption = (key: number, patch: Partial<OptionRow>) =>
    setOptions((rows) => rows.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  const leftRows = options.filter((o) => o.role === "L");
  const rightRows = options.filter((o) => o.role === "R");

  const changeRole = (key: number, role: "L" | "R") => {
    updateOption(key, { role });
    setPairs({});
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const payloadOptions = options
        .filter((o) => o.optionTextUr.trim() !== "" || o.optionTextAr.trim() !== "")
        .map((o) => ({
          optionTextUr: o.optionTextUr,
          ...(o.optionTextAr.trim() ? { optionTextAr: o.optionTextAr } : {}),
          isCorrect: o.isCorrect,
          ...(type === "MATCHING" ? { matchingKey: o.role } : {}),
        }));

      let correctAnswer: unknown;
      if (effectiveMode === "AUTO") {
        if (type === "MCQ" || type === "TRUE_FALSE") {
          const index = payloadOptions.findIndex((o) => o.isCorrect);
          if (index >= 0) correctAnswer = { index };
        } else if (type === "MULTI_SELECT") {
          const indexes = payloadOptions.flatMap((o, i) => (o.isCorrect ? [i] : []));
          if (indexes.length > 0) correctAnswer = { indexes };
        } else if (isTextKeyType) {
          if (correctText.trim()) correctAnswer = { text: correctText };
        } else if (type === "MATCHING") {
          if (Object.keys(pairs).length > 0) correctAnswer = { pairs };
        }
      }

      const res = await fetch("/api/admin/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          bodyUr,
          ...(bodyAr.trim() ? { bodyAr } : {}),
          ...(subjectId ? { subjectId } : undefined),
          ...(programmeId ? { curriculumProgramId: programmeId } : undefined),
          ...(yearId ? { academicYearId: yearId } : undefined),
          ...(bookId ? { bookId } : undefined),
          ...(chapterId ? { chapterId } : undefined),
          ...(lessonId ? { lessonId } : undefined),
          ...(learningObjectiveUr.trim() ? { learningObjectiveUr } : undefined),
          difficultyLevel,
          gradingMode: effectiveMode,
          options: payloadOptions,
          ...(correctAnswer !== undefined ? { correctAnswer } : {}),
          explanationUr,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(apiErrorMessage(data) ?? tErrors("network"));
        return;
      }
      setSuccess(t("success"));
      setBodyUr("");
      setBodyAr("");
      setCorrectText("");
      setLearningObjectiveUr("");
      setOptions(defaultOptions(type));
      setPairs({});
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
      <div className="mt-1 rounded-md bg-surface-alt/50 px-3 py-2">
        <p className="text-xs font-bold text-ink-muted">{t("protocolTitle")}</p>
        <ul className="mt-1 list-inside list-disc space-y-0.5 text-sm leading-6 text-ink-muted">
          <li>{t("protocolMcq")}</li>
          <li>{t("protocolMulti")}</li>
          <li>{t("protocolText")}</li>
          <li>{t("protocolMatching")}</li>
          <li>{t("protocolRubric")}</li>
        </ul>
      </div>

      <form className="mt-4 grid gap-3 md:grid-cols-3" onSubmit={submit}>
        <label className="space-y-1">
          <span className={label}>{t("type")}</span>
          <select required className={input} value={type} onChange={(e) => changeType(e.target.value)}>
            {QUESTION_TYPES.map((qt) => (
              <option key={qt} value={qt}>
                {typeLabels[qt]}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 md:col-span-2">
          <span className={label}>{t("bodyUr")}</span>
          <input
            required
            minLength={3}
            dir="rtl"
            lang="ur"
            className={`${input} font-urdu`}
            value={bodyUr}
            onChange={(e) => setBodyUr(e.target.value)}
          />
        </label>

        <label className="space-y-1 md:col-span-3">
          <span className={label}>{t("bodyAr")}</span>
          <input
            dir="rtl"
            lang="ar"
            className={`${input} font-arabic`}
            value={bodyAr}
            onChange={(e) => setBodyAr(e.target.value)}
          />
        </label>

        <label className="space-y-1">
          <span className={label}>{t("difficulty")}</span>
          <select
            className={input}
            value={difficultyLevel}
            onChange={(e) => setDifficultyLevel(Number(e.target.value))}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {difficultyLabels[n]}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1">
          <span className={label}>{t("gradingMode")}</span>
          <select
            className={input}
            value={effectiveMode}
            disabled={isDescriptive}
            onChange={(e) => setGradingMode(e.target.value === "RUBRIC" ? "RUBRIC" : "AUTO")}
          >
            <option value="AUTO">{tCommon("gradingMode.AUTO")}</option>
            <option value="RUBRIC">{tCommon("gradingMode.RUBRIC")}</option>
          </select>
        </label>

        <div className="space-y-1 md:col-span-3">
          <p className={`rounded-md px-3 py-2 text-sm ${isDescriptive ? "bg-warning/10 text-warning" : "bg-primary/5 text-primary"}`}>
            {isDescriptive ? t("rubricNote") : t("autoNote")}
          </p>
        </div>

        <label className="space-y-1">
          <span className={label}>{tCommon("subjectLabel")}</span>
          <select className={input} value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
            <option value="">{tCommon("selectPrompt")}</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {pickName(locale, s)}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1">
          <span className={label}>{t("programme")}</span>
          <select
            className={input}
            value={programmeId}
            onChange={(e) => {
              setProgrammeId(e.target.value);
              setYearId("");
            }}
          >
            <option value="">{tCommon("selectPrompt")}</option>
            {programmes.map((p) => (
              <option key={p.id} value={p.id}>
                {pickTitle(locale, p)}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1">
          <span className={label}>{t("year")}</span>
          <select className={input} value={yearId} onChange={(e) => setYearId(e.target.value)}>
            <option value="">{tCommon("selectPrompt")}</option>
            {yearsForProgramme.map((y) => (
              <option key={y.id} value={y.id}>
                {pickTitle(locale, y)}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1">
          <span className={label}>{tCommon("bookLabel")}</span>
          <select
            className={input}
            value={bookId}
            onChange={(e) => {
              setBookId(e.target.value);
              setChapterId("");
              setLessonId("");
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
          <span className={label}>{t("chapter")}</span>
          <select
            className={input}
            value={chapterId}
            disabled={!selectedBook}
            onChange={(e) => {
              setChapterId(e.target.value);
              setLessonId("");
            }}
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
          <span className={label}>{t("lesson")}</span>
          <select className={input} value={lessonId} disabled={!selectedBook} onChange={(e) => setLessonId(e.target.value)}>
            <option value="">{tCommon("noneOption")}</option>
            {selectedBook?.lessons
              .filter((l) => !chapterId || l.chapterId === chapterId)
              .map((l) => (
                <option key={l.id} value={l.id}>
                  {l.titleUr}
                </option>
              ))}
          </select>
        </label>

        <label className="space-y-1 md:col-span-3">
          <span className={label}>{t("objective")}</span>
          <input
            dir="rtl"
            lang="ur"
            className={`${input} font-urdu`}
            value={learningObjectiveUr}
            onChange={(e) => setLearningObjectiveUr(e.target.value)}
          />
        </label>

        {/* per-type key / rubric fields */}
        {effectiveMode === "AUTO" && (isChoiceType || type === "MATCHING") && (
          <fieldset className="md:col-span-3 space-y-3 rounded-md border border-line p-4">
            <legend className="px-1 text-sm font-bold">{t("options")}</legend>
            <div className="grid gap-3 md:grid-cols-2">
              {options.map((o, i) => (
                <div key={o.key} className="rounded-md bg-surface-alt/50 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-ink-muted">#{i + 1}</span>
                    <div className="flex items-center gap-3">
                      {type === "MATCHING" ? (
                        <label className="flex items-center gap-1 text-xs">
                          <span className="text-ink-muted">{t("role")}</span>
                          <select
                            className="rounded border border-line bg-surface-raised px-1.5 py-0.5"
                            value={o.role}
                            onChange={(e) => changeRole(o.key, e.target.value === "R" ? "R" : "L")}
                          >
                            <option value="L">{t("roleLeft")}</option>
                            <option value="R">{t("roleRight")}</option>
                          </select>
                        </label>
                      ) : (
                        <label className="flex items-center gap-1 text-xs">
                          <input
                            type="checkbox"
                            checked={o.isCorrect}
                            onChange={(e) => updateOption(o.key, { isCorrect: e.target.checked })}
                          />
                          <span>{t("isCorrect")}</span>
                        </label>
                      )}
                      <button
                        type="button"
                        onClick={() => setOptions((rows) => rows.filter((r) => r.key !== o.key))}
                        className="text-xs text-danger hover:underline"
                      >
                        {t("removeOption")}
                      </button>
                    </div>
                  </div>
                  <input
                    required
                    dir="rtl"
                    lang="ur"
                    className={`${input} mt-2 font-urdu`}
                    placeholder={t("optionTextUr")}
                    value={o.optionTextUr}
                    onChange={(e) => updateOption(o.key, { optionTextUr: e.target.value })}
                  />
                  <input
                    dir="rtl"
                    lang="ar"
                    className={`${input} mt-2 font-arabic`}
                    placeholder={t("optionTextAr")}
                    value={o.optionTextAr}
                    onChange={(e) => updateOption(o.key, { optionTextAr: e.target.value })}
                  />
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setOptions((rows) => [...rows, { key: nextKey(), optionTextUr: "", optionTextAr: "", isCorrect: false, role: "L" }])}
              className="rounded-md border border-primary/40 bg-primary/5 px-4 py-1.5 text-sm font-bold text-primary hover:bg-primary/10"
            >
              + {t("addOption")}
            </button>

            {type === "MATCHING" && (
              <div className="rounded-md bg-surface-alt/50 p-3">
                <p className="text-sm font-bold">{t("pairFor")}</p>
                <p className="mt-1 text-xs text-ink-muted">{t("matchingNote")}</p>
                <div className="mt-2 grid gap-2 md:grid-cols-2">
                  {leftRows.map((l) => (
                    <label key={l.key} className="flex items-center gap-2 text-sm">
                      <span dir="rtl" lang="ur" className="flex-1 truncate font-urdu">
                        {l.optionTextUr || `#${options.indexOf(l) + 1}`}
                      </span>
                      <select
                        className="rounded-md border border-line bg-surface-raised px-2 py-1 text-sm"
                        value={pairs[String(l.key)] ?? ""}
                        onChange={(e) =>
                          setPairs((p) => {
                            const next = { ...p };
                            if (e.target.value) next[String(l.key)] = e.target.value;
                            else delete next[String(l.key)];
                            return next;
                          })
                        }
                      >
                        <option value="">{tCommon("selectPrompt")}</option>
                        {rightRows.map((r) => (
                          <option key={r.key} value={String(r.key)}>
                            {r.optionTextUr || `#${options.indexOf(r) + 1}`}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </fieldset>
        )}

        {effectiveMode === "AUTO" && isTextKeyType && (
          <label className="space-y-1 md:col-span-3">
            <span className={label}>{t("correctText")}</span>
            <input
              required
              dir="rtl"
              lang="ur"
              className={`${input} font-urdu`}
              value={correctText}
              onChange={(e) => setCorrectText(e.target.value)}
            />
          </label>
        )}

        <label className="space-y-1 md:col-span-3">
          <span className={label}>{effectiveMode === "RUBRIC" ? t("rubricGuidance") : t("explanationAuto")}</span>
          <textarea
            required
            minLength={3}
            rows={3}
            dir="rtl"
            lang="ur"
            className={`${input} font-urdu`}
            value={explanationUr}
            onChange={(e) => setExplanationUr(e.target.value)}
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
