"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import type { Exam, ExamQuestion } from "@/lib/types";
import { normalizeUrduArabic } from "@/data";

/**
 * Exam player. Question prompts, options, answers and explanations are
 * CONTENT (recorded Urdu — kept verbatim in both interface locales, §4);
 * instructions, the timer, submit/finish controls and result/review labels
 * are interface and follow the interface locale.
 */

function gradeAnswer(q: ExamQuestion, value: string): boolean {
  if (q.type === "mcq") {
    return Number(value) === q.answerIndex;
  }
  return normalizeUrduArabic(value) === normalizeUrduArabic(q.answerUr);
}

function fmt(sec: number): string {
  const m = Math.floor(sec / 60)
    .toString()
    .padStart(2, "0");
  const s = (sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export function ExamPlayer({ exam }: { exam: Exam }) {
  const t = useTranslations("exams");
  const tCommon = useTranslations("common");
  const [phase, setPhase] = useState<"attempt" | "result">("attempt");
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(exam.durationMinutes * 60);

  const question = exam.questions[current];
  const answeredCount = Object.keys(answers).length;
  const canSubmit = answeredCount === exam.questions.length;

  const submit = () => {
    setPhase("result");
    setSecondsLeft(0);
  };

  useEffect(() => {
    if (phase !== "attempt") return;
    // Timer + auto-submit on expiry — all state updates happen inside the
    // timeout callback, never synchronously in the effect body.
    const t = setTimeout(() => {
      if (secondsLeft <= 1) {
        setSecondsLeft(0);
        setPhase("result");
      } else {
        setSecondsLeft((s) => s - 1);
      }
    }, 1000);
    return () => clearTimeout(t);
  }, [secondsLeft, phase]);

  const score = useMemo(() => {
    const correct = exam.questions.filter((q) => gradeAnswer(q, answers[q.id] ?? "")).length;
    return { correct, total: exam.questions.length };
  }, [exam, answers]);

  const setAnswer = (id: string, value: string) =>
    setAnswers((prev) => ({ ...prev, [id]: value }));

  if (phase === "result") {
    return (
      <div className="space-y-6">
        <div className="rounded-lg border border-line bg-surface-raised p-6 text-center shadow-card">
          <h3 className="text-xl font-bold text-primary">
            {t("result")} — <span className="font-urdu" dir="rtl" lang="ur">{exam.titleUr}</span>
          </h3>
          <p className="mt-3 text-4xl font-bold tabular-nums text-accent">
            {score.correct} / {score.total}
          </p>
          <p className="mt-2 text-base text-ink-muted">
            {t("scoreLabel", { score: score.correct, total: score.total })}
          </p>
          <p className="mt-2 text-base text-ink-muted">
            {score.correct === score.total
              ? t("allCorrect")
              : score.correct >= score.total / 2
                ? t("goodTry")
                : t("tryAgainAdvice")}
          </p>
          <button
            type="button"
            onClick={() => {
              setPhase("attempt");
              setAnswers({});
              setCurrent(0);
              setSecondsLeft(exam.durationMinutes * 60);
            }}
            className="mt-4 rounded-md bg-primary px-5 py-2 text-base text-on-primary hover:bg-primary-soft"
          >
            {t("retry")}
          </button>
        </div>

        <ol className="space-y-4">
          {exam.questions.map((q, i) => {
            const given = answers[q.id] ?? "";
            const correct = gradeAnswer(q, given);
            return (
              <li key={q.id} className={`rounded-lg border px-5 py-4 ${correct ? "border-success/50 bg-success/5" : "border-danger/50 bg-danger/5"}`}>
                <p className="text-base font-bold leading-8">
                  {i + 1}.{" "}
                  <span className="font-urdu" dir="rtl" lang="ur">{q.promptUr}</span>{" "}
                  {q.arabic && <span dir="rtl" lang="ar" className="font-arabic text-lg">{q.arabic}</span>}
                </p>
                <p className="mt-1 text-sm text-ink-muted">
                  {t("yourAnswer")}{" "}
                  <span className="font-bold font-urdu" dir="rtl" lang="ur">
                    {q.type === "mcq" && given ? (q.options ?? [])[Number(given)] : given || "—"}
                  </span>
                </p>
                {!correct && (
                  <p className="mt-1 text-sm">
                    {t("correctAnswer")}{" "}
                    <span className="font-bold text-success font-urdu" dir="rtl" lang="ur">{q.answerUr}</span>
                  </p>
                )}
                <p className="font-urdu mt-2 border-t border-line pt-2 text-sm leading-7 text-ink-muted" dir="rtl" lang="ur">
                  {q.explanationUr}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface-raised px-5 py-3 shadow-card">
          <span className="text-base text-ink-muted">
            {t("questionOf", { current: current + 1, total: exam.questions.length })}
          </span>
          <span
            className={`rounded-full px-4 py-1.5 text-base font-bold tabular-nums ${secondsLeft < 60 ? "bg-danger/10 text-danger" : "bg-primary/10 text-primary"}`}
            aria-live="polite"
            aria-label={t("timeRemainingAria")}
          >
            ⏱ {fmt(secondsLeft)}
          </span>
        </div>

        <fieldset className="rounded-lg border border-line bg-surface-raised px-5 py-5 shadow-card">
          <legend className="sr-only">{t("questionNumber", { number: current + 1 })}</legend>
          <p className="text-lg font-bold leading-9">
            <span className="font-urdu" dir="rtl" lang="ur">{question.promptUr}</span>
          </p>
          {question.arabic && (
            <p dir="rtl" lang="ar" className="font-arabic mt-3 rounded-md bg-surface-alt px-4 py-3 text-2xl">
              {question.arabic}
            </p>
          )}

          <div className="mt-4 space-y-2.5">
            {(question.options ?? []).map((opt, i) => (
              <label
                key={opt}
                className={`flex cursor-pointer items-center gap-3 rounded-md border px-4 py-3 text-base transition-colors ${
                  answers[question.id] === String(i)
                    ? "border-primary bg-primary/10"
                    : "border-line bg-surface-raised hover:bg-surface-alt/50"
                }`}
              >
                <input
                  type="radio"
                  name={question.id}
                  checked={answers[question.id] === String(i)}
                  onChange={() => setAnswer(question.id, String(i))}
                  className="size-4"
                />
                <span className="font-urdu" dir="rtl" lang="ur">{opt}</span>
              </label>
            ))}

            {question.type === "truefalse" &&
              ["درست", "غلط"].map((opt) => (
                <label
                  key={opt}
                  className={`flex cursor-pointer items-center gap-3 rounded-md border px-4 py-3 text-base transition-colors ${
                    answers[question.id] === opt
                      ? "border-primary bg-primary/10"
                      : "border-line bg-surface-raised hover:bg-surface-alt/50"
                  }`}
                >
                  <input
                    type="radio"
                    name={question.id}
                    checked={answers[question.id] === opt}
                    onChange={() => setAnswer(question.id, opt)}
                    className="size-4"
                  />
                  <span className="font-urdu" dir="rtl" lang="ur">{opt}</span>
                </label>
              ))}

            {(question.type === "fill" || question.type === "translate") && (
              <input
                type="text"
                value={answers[question.id] ?? ""}
                onChange={(e) => setAnswer(question.id, e.target.value)}
                dir={question.type === "translate" && question.arabic ? "rtl" : "auto"}
                placeholder={t("answerPlaceholder")}
                className="w-full rounded-md border border-line bg-surface-raised px-4 py-3 text-base focus:border-primary focus:outline-none"
              />
            )}
          </div>
        </fieldset>

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setCurrent((c) => Math.max(0, c - 1))}
            disabled={current === 0}
            className="rounded-md border border-line px-5 py-2 text-base hover:bg-surface-alt disabled:opacity-40"
          >
            <span aria-hidden className="ltr:hidden">→</span>
            <span aria-hidden className="rtl:hidden">←</span> {tCommon("previous")}
          </button>
          {current < exam.questions.length - 1 ? (
            <button
              type="button"
              onClick={() => setCurrent((c) => Math.min(exam.questions.length - 1, c + 1))}
              className="rounded-md bg-primary px-5 py-2 text-base text-on-primary hover:bg-primary-soft"
            >
              {tCommon("next")}{" "}
              <span aria-hidden className="ltr:hidden">←</span>
              <span aria-hidden className="rtl:hidden">→</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={submit}
              className="rounded-md bg-accent px-5 py-2 text-base text-white hover:bg-accent-strong"
            >
              {t("finishAndViewResult")}
            </button>
          )}
        </div>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-lg border border-line bg-surface-raised p-4 shadow-card">
          <p className="mb-3 text-sm font-bold text-ink-muted">{t("questionMap")}</p>
          <div className="grid grid-cols-6 gap-2 lg:grid-cols-3">
            {exam.questions.map((q, i) => (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrent(i)}
                aria-label={
                  t("questionMapAria", { number: i + 1 }) +
                  (answers[q.id] ? ` — ${t("answeredAria")}` : "")
                }
                className={`aspect-square rounded-md text-base tabular-nums ${
                  i === current
                    ? "bg-primary text-on-primary"
                    : answers[q.id]
                      ? "bg-primary/15 text-primary"
                      : "bg-surface-alt text-ink-muted"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-ink-muted">
            {t("answersSummary", { answered: answeredCount, total: exam.questions.length })}
          </p>
        </div>
        <button
          type="button"
          onClick={submit}
          disabled={!answeredCount}
          className="w-full rounded-md border border-accent/60 bg-accent/10 px-4 py-2.5 text-base font-bold text-accent transition-colors hover:bg-accent/20 disabled:opacity-40"
        >
          {canSubmit ? t("finishExam") : t("completeAnswersFirst")}
        </button>
        <p className="text-xs leading-6 text-ink-muted">{t("sampleNotice")}</p>
      </aside>
    </div>
  );
}
