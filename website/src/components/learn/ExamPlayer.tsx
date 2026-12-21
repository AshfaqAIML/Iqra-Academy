"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { apiErrorMessage } from "@/lib/api-error";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Modal } from "@/components/ui/Modal";

/**
 * Exam player — the real attempt flow against /api/exams/[idOrSlug].
 * Question bodies, options, answers and explanations are CONTENT (Urdu /
 * Arabic, kept verbatim in both interface locales); the timer, autosave,
 * submit and result chrome follow the interface locale.
 *
 * Answer shapes per type (server contract, services/exams.ts):
 * MCQ/TRUE_FALSE {index} · MULTI_SELECT {indexes} · FILL_BLANK /
 * TRANSLATION_AR_UR / QURANIC_VOCABULARY {text} · MATCHING
 * {pairs: Record<leftId, rightId>} (options carry matchingKey L/R) ·
 * descriptive types free-form {text} or {lines}.
 */

type Option = {
  id: string;
  orderIndex: number;
  optionTextUr: string;
  optionTextAr: string | null;
  matchingKey: string | null;
};

type SafeQuestion = {
  id: string;
  type: string;
  bodyUr: string;
  bodyAr: string | null;
  difficultyLevel: number;
  gradingMode: string;
  learningObjectiveUr: string | null;
  options: Option[];
};

type AnswerValue =
  | { index: number }
  | { indexes: number[] }
  | { text: string }
  | { lines: string[] }
  | { pairs: Record<string, string> };

type AttemptAnswer = { questionId: string; answer: unknown; safeQuestion: SafeQuestion };

type AttemptView = {
  id: string;
  attemptNumber: number;
  startedAt: string;
  expiresAt: string | null;
  status: string;
  answers: AttemptAnswer[];
};

type AttemptRow = {
  id: string;
  attemptNumber: number;
  startedAt: string;
  submittedAt: string | null;
  status: string;
  score: number | null;
  passed: boolean | null;
};

type ExamMeta = {
  id: string;
  slug: string | null;
  titleUr: string;
  scope: string;
  timeLimitMinutes: number;
  totalMarks: number;
  passingScore: number;
  maxAttempts: number;
  shuffleQuestions?: boolean;
  shuffleOptions?: boolean;
  retakePolicyUr?: string | null;
};

type ResultQuestion = {
  answerId: string;
  questionId: string;
  type: string;
  bodyUr: string;
  bodyAr: string | null;
  learningObjectiveUr: string | null;
  marks: number;
  studentAnswer: unknown;
  options: { orderIndex: number; optionTextUr: string; optionTextAr: string | null; matchingKey: string | null }[];
  autoScore: number | null;
  teacherScore: number | null;
  teacherFeedbackUr: string | null;
  correctAnswer: unknown;
  explanationUr: string | null;
  gradingMode: "AUTO" | "RUBRIC";
};

type ResultDetail = {
  id: string;
  attemptNumber: number;
  status: string;
  score: number | null;
  passed: boolean | null;
  totalMarks: number;
  passingScore: number;
  submittedAt: string | null;
  perQuestion: ResultQuestion[];
};

type ExamGet = { exam: ExamMeta; attempts: AttemptRow[]; openAttempt: AttemptView | null; lastResult: ResultDetail | null };

type Phase = "loading" | "idle" | "active" | "result";

const DESCRIPTIVE_TEXT = new Set([
  "SHORT_ANSWER",
  "LONG_ANSWER",
  "TRANSLATION_AR_UR",
  "TRANSLATION_UR_AR",
  "FIQH_PROBLEM_SOLVING",
  "HADITH_EXPLANATION",
  "ESSAY",
]);
const STRUCTURED = new Set(["IRAB", "SARF_CONJUGATION", "ARABIC_GRAMMATICAL_ANALYSIS"]);
const SINGLE_LINE = new Set(["FILL_BLANK", "QURANIC_VOCABULARY"]);

/** Restore a stored answer into the player's working value. */
function normalizeAnswer(type: string, raw: unknown): AnswerValue | null {
  if (!raw || typeof raw !== "object") return null;
  const a = raw as Record<string, unknown>;
  if ((type === "MCQ" || type === "TRUE_FALSE") && typeof a.index === "number") return { index: a.index };
  if (type === "MULTI_SELECT" && Array.isArray(a.indexes)) return { indexes: a.indexes as number[] };
  if (type === "MATCHING" && a.pairs && typeof a.pairs === "object") {
    return { pairs: a.pairs as Record<string, string> };
  }
  if (typeof a.text === "string" && a.text.trim()) return { text: a.text };
  if (Array.isArray(a.lines) && a.lines.some((l) => String(l ?? "").trim())) {
    return { lines: a.lines.map((l) => String(l ?? "")) };
  }
  return null;
}

const hasAnswer = (v: AnswerValue | null | undefined): boolean => {
  if (!v) return false;
  if ("index" in v) return true;
  if ("indexes" in v) return v.indexes.length > 0;
  if ("text" in v) return v.text.trim().length > 0;
  if ("lines" in v) return v.lines.some((l) => l.trim().length > 0);
  if ("pairs" in v) return Object.keys(v.pairs).length > 0;
  return false;
};

function fmt(sec: number): string {
  const m = Math.max(0, Math.floor(sec / 60))
    .toString()
    .padStart(2, "0");
  const s = Math.max(0, Math.floor(sec % 60))
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
}

/** Deterministic visual shuffle of the right MATCHING column. */
function seededShuffle<T>(items: T[], seed: string): T[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    h = (Math.imul(h, 48271) + 11) % 2147483647;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function ExamPlayer({ examKey }: { examKey: string }) {
  const t = useTranslations("exams");
  const tCommon = useTranslations("common");
  const tErrors = useTranslations("errors");
  const locale = useLocale();
  const dateLocale = locale === "ur" ? "ur-PK" : "en-GB";

  const [phase, setPhase] = useState<Phase>("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [meta, setMeta] = useState<ExamMeta | null>(null);
  const [attempts, setAttempts] = useState<AttemptRow[]>([]);
  const [lastResult, setLastResult] = useState<ResultDetail | null>(null);
  const [showLastResult, setShowLastResult] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);

  const [attempt, setAttempt] = useState<AttemptView | null>(null);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [current, setCurrent] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [autosaveError, setAutosaveError] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<ResultDetail | null>(null);
  const [autoSubmitted, setAutoSubmitted] = useState(false);

  const dirtyRef = useRef<Set<string>>(new Set());
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const submittingRef = useRef(false);

  const questions = useMemo(
    () => attempt?.answers.map((a) => a.safeQuestion) ?? [],
    [attempt],
  );
  const question = questions[current] ?? null;

  const finish = useCallback((detail: ResultDetail) => {
    setResult(detail);
    setConfirmOpen(false);
    setPhase("result");
  }, []);

  /** GET — exam meta, attempt history, open attempt, last result. */
  const load = useCallback(async () => {
    setPhase("loading");
    setLoadError(null);
    try {
      const res = await fetch(`/api/exams/${examKey}`, { cache: "no-store" });
      const body = await res.json();
      if (!res.ok || !body.ok) throw new Error("failed");
      const data = body.data as ExamGet;
      setMeta(data.exam);
      setAttempts(data.attempts);
      setLastResult(data.lastResult);
      setPhase("idle");
    } catch {
      setLoadError(t("loadError"));
      setPhase("idle");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examKey]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch-on-mount; setState only inside the async loader after awaits
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examKey]);

  const enterAttempt = (view: AttemptView) => {
    const restored: Record<string, AnswerValue> = {};
    for (const a of view.answers) {
      const v = normalizeAnswer(a.safeQuestion.type, a.answer);
      if (v) restored[a.questionId] = v;
    }
    dirtyRef.current = new Set();
    setAttempt(view);
    setAnswers(restored);
    setCurrent(0);
    setSavedAt(null);
    setAutosaveError(false);
    setAutoSubmitted(false);
    setResult(null);
    setSecondsLeft(view.expiresAt ? Math.floor((new Date(view.expiresAt).getTime() - Date.now()) / 1000) : null);
    setPhase("active");
  };

  const start = async () => {
    setStarting(true);
    setStartError(null);
    try {
      const res = await fetch(`/api/exams/${examKey}`, { method: "POST" });
      const body = await res.json();
      if (!res.ok || !body.ok) {
        setStartError(apiErrorMessage(body) ?? tErrors("network"));
        return;
      }
      const { attempt: view, examination } = body.data as {
        attempt: AttemptView;
        examination: ExamMeta;
      };
      setMeta((m) => (m ? { ...m, ...examination } : examination));
      enterAttempt(view);
    } catch {
      setStartError(tErrors("network"));
    } finally {
      setStarting(false);
    }
  };

  /** PATCH — debounced autosave of the answers changed since the last save. */
  const runAutosave = useCallback(async () => {
    const dirty = [...dirtyRef.current];
    if (dirty.length === 0 || !attempt) return;
    const payload = dirty
      .map((questionId) => ({ questionId, answer: answersRef.current[questionId] ?? null }))
      .filter((a) => a.answer !== null);
    if (payload.length === 0) return;
    setSaving(true);
    setAutosaveError(false);
    try {
      const res = await fetch(`/api/exams/${examKey}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ answers: payload }),
      });
      const body = await res.json();
      if (!res.ok || !body.ok) {
        if (body.code === "ATTEMPT_EXPIRED") {
          const view = await (await fetch(`/api/exams/${examKey}`, { cache: "no-store" })).json();
          if (view?.data?.lastResult) finish(view.data.lastResult as ResultDetail);
          return;
        }
        setAutosaveError(true);
        return;
      }
      for (const q of dirty) dirtyRef.current.delete(q);
      setSavedAt((body.data?.at as string | null) ?? new Date().toISOString());
    } catch {
      setAutosaveError(true);
    } finally {
      setSaving(false);
    }
  }, [attempt, examKey, finish]);

  const answersRef = useRef<Record<string, AnswerValue>>({});
  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability -- mirror of state for the autosave timer (mutating a ref in an effect is the documented pattern)
    answersRef.current = answers;
  }, [answers]);

  const setAnswer = (questionId: string, value: AnswerValue | null) => {
    if (value === null) return;
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    dirtyRef.current.add(questionId);
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => void runAutosave(), 3000);
  };

  /** PUT — submit (manual or automatic when the countdown reaches zero). */
  const submit = useCallback(async () => {
    if (!attempt || submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError(null);
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    try {
      const all = questions
        .map((q) => ({ questionId: q.id, answer: answersRef.current[q.id] ?? null }))
        .filter((a) => a.answer !== null);
      const res = await fetch(`/api/exams/${examKey}`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ answers: all.length > 0 ? all : [{ questionId: questions[0].id, answer: null }] }),
      });
      const body = await res.json();
      if (!res.ok || !body.ok) {
        setSubmitError(apiErrorMessage(body) ?? t("submit.error"));
        return;
      }
      finish(body.data.detail as ResultDetail);
    } catch {
      setSubmitError(t("submit.error"));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }, [attempt, examKey, finish, questions, t]);

  // Countdown from the server deadline; auto-submit at zero.
  useEffect(() => {
    if (phase !== "active" || !attempt?.expiresAt) return;
    const deadline = new Date(attempt.expiresAt).getTime();
    const tick = () => {
      const left = Math.floor((deadline - Date.now()) / 1000);
      if (left <= 0) {
        setSecondsLeft(0);
        setAutoSubmitted(true);
        void submit();
        return;
      }
      setSecondsLeft(left);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [phase, attempt, submit]);

  // Keyboard 1–9 selects MCQ / TRUE_FALSE options.
  useEffect(() => {
    if (phase !== "active" || !question) return;
    if (question.type !== "MCQ" && question.type !== "TRUE_FALSE") return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      const n = Number(e.key);
      if (!Number.isInteger(n) || n < 1 || n > question.options.length) return;
      setAnswer(question.id, { index: n - 1 });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, question]);

  const answeredCount = questions.filter((q) => hasAnswer(answers[q.id])).length;
  const statusLabel: Record<string, string> = {
    IN_PROGRESS: t("attemptStatus.IN_PROGRESS"),
    SUBMITTED: t("attemptStatus.SUBMITTED"),
    GRADED: t("attemptStatus.GRADED"),
  };
  const scopeLabel: Record<string, string> = {
    LESSON: t("scope.LESSON"),
    CHAPTER: t("scope.CHAPTER"),
    MODULE: t("scope.MODULE"),
    SUBJECT: t("scope.SUBJECT"),
    BOOK: t("scope.BOOK"),
    YEAR: t("scope.YEAR"),
    FINAL: t("scope.FINAL"),
  };
  const typeLabel = (type: string): string =>
    (t as (k: string, values?: Record<string, unknown>) => string)(`questionTypes.${type}`, {}) ?? type;

  // ---------------------------------------------------------------- loading
  if (phase === "loading") {
    return <p className="py-16 text-center text-base text-ink-muted">{tCommon("loading")}</p>;
  }

  if (!meta) {
    return (
      <div className="space-y-4">
        <EmptyState title={t("loadError")} body={loadError ?? undefined} />
        <div className="flex justify-center gap-3">
          <button type="button" onClick={() => void load()} className="rounded-md border border-line px-5 py-2 text-base hover:bg-surface-alt">
            {t("retry")}
          </button>
          <Link href="/study/exams" className="rounded-md bg-primary px-5 py-2 text-base text-on-primary hover:bg-primary-soft">
            {t("result.backToList")}
          </Link>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------- result
  const finished = phase === "result" && result ? result : null;

  const renderAnswerText = (type: string, opts: { optionTextUr: string }[] | Option[], raw: unknown): React.ReactNode => {
    if (raw === null || raw === undefined) return <span className="text-ink-muted">{t("result.noAnswer")}</span>;
    const a = raw as Record<string, unknown>;
    if (typeof a.index === "number") {
      return <span className="font-urdu" dir="rtl" lang="ur">{opts[a.index]?.optionTextUr ?? "—"}</span>;
    }
    if (Array.isArray(a.indexes)) {
      return (
        <span className="font-urdu" dir="rtl" lang="ur">
          {(a.indexes as number[]).map((i) => opts[i]?.optionTextUr ?? "—").join(" · ")}
        </span>
      );
    }
    if (typeof a.text === "string" && a.text.trim()) {
      return <span className="font-urdu" dir="rtl" lang="ur">{a.text}</span>;
    }
    if (Array.isArray(a.lines)) {
      return (
        <span className="font-urdu" dir="rtl" lang="ur">
          {(a.lines as string[]).filter((l) => l.trim()).join(" · ") || "—"}
        </span>
      );
    }
    if (a.pairs && typeof a.pairs === "object") {
      const n = Object.keys(a.pairs as object).length;
      return <span className="tabular-nums">{n} / {opts.length / 2}</span>;
    }
    return <span className="text-ink-muted">{t("result.noAnswer")}</span>;
  };

  const renderCorrect = (q: ResultQuestion): React.ReactNode => {
    if (q.gradingMode === "RUBRIC") return null;
    const a = (q.correctAnswer ?? {}) as Record<string, unknown>;
    if (typeof a.index === "number") {
      return <span className="font-urdu" dir="rtl" lang="ur">{q.options[a.index]?.optionTextUr ?? "—"}</span>;
    }
    if (Array.isArray(a.indexes)) {
      return (
        <span className="font-urdu" dir="rtl" lang="ur">
          {(a.indexes as number[]).map((i) => q.options[i]?.optionTextUr ?? "—").join(" · ")}
        </span>
      );
    }
    if (typeof a.text === "string" && a.text.trim()) {
      return <span className="font-urdu" dir="rtl" lang="ur">{a.text}</span>;
    }
    return null;
  };

  if (finished) {
    const pending = finished.status === "SUBMITTED" || finished.score === null;
    return (
      <div className="space-y-6">
        <Card>
          <CardBody className="space-y-3 text-center">
            <h2 className="text-xl font-bold text-primary">{t("result.title")}</h2>
            {pending ? (
              <>
                <p className="text-base font-bold text-warning">{t("result.awaitingTitle")}</p>
                <p className="mx-auto max-w-2xl text-sm leading-7 text-ink-muted">{t("result.awaitingBody")}</p>
              </>
            ) : (
              <>
                <p
                  className={`inline-block rounded-full px-4 py-1.5 text-base font-bold ${
                    finished.passed ? "bg-primary/10 text-primary" : "bg-danger/10 text-danger"
                  }`}
                >
                  {finished.passed ? t("result.passed") : t("result.failed")}
                </p>
                <p className="text-4xl font-bold tabular-nums text-accent">
                  {finished.score ?? 0} / {finished.totalMarks}
                </p>
                <p className="text-sm text-ink-muted">{t("result.passLine", { marks: finished.passingScore })}</p>
              </>
            )}
            {finished.submittedAt && (
              <p className="text-xs text-ink-muted tabular-nums">
                {t("result.submittedAt", { date: new Date(finished.submittedAt).toLocaleString(dateLocale) })}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  void load();
                  setShowLastResult(false);
                }}
                className="rounded-md border border-line px-5 py-2 text-base hover:bg-surface-alt"
              >
                {t("viewLastResult")}
              </button>
              <Link href="/study/exams" className="rounded-md bg-primary px-5 py-2 text-base text-on-primary hover:bg-primary-soft">
                {t("result.backToList")}
              </Link>
            </div>
            {submitError && <p className="text-sm text-danger">{submitError}</p>}
          </CardBody>
        </Card>

        <h3 className="text-lg font-bold">{t("result.reviewTitle")}</h3>
        <ol className="space-y-4">
          {finished.perQuestion.map((q, i) => {
            const score = q.autoScore ?? q.teacherScore ?? null;
            return (
              <li key={q.answerId} className="rounded-lg border border-line bg-surface-raised px-5 py-4 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/70 pb-2">
                  <p className="text-sm font-bold">
                    {t("result.questionNumber", { number: i + 1 })}
                    <span className="ms-2 rounded-full bg-surface-alt px-2.5 py-0.5 text-xs font-normal text-ink-muted">
                      {typeLabel(q.type)}
                    </span>
                  </p>
                  <p className="text-sm tabular-nums">
                    {score === null ? (
                      <span className="text-warning">{t("result.awaitingScore")}</span>
                    ) : (
                      <span className={score >= q.marks ? "text-success" : "text-danger"}>
                        {t("result.marksLine", { got: score, max: q.marks })}
                      </span>
                    )}
                  </p>
                </div>
                <p className="mt-3 text-base font-bold leading-8 font-urdu" dir="rtl" lang="ur">{q.bodyUr}</p>
                {q.bodyAr && (
                  <p dir="rtl" lang="ar" className="font-arabic mt-2 rounded-md bg-surface-alt px-4 py-3 text-2xl leading-[2.2]">
                    {q.bodyAr}
                  </p>
                )}
                <p className="mt-3 text-sm">
                  <span className="font-bold text-ink-muted">{t("result.yourAnswer")}: </span>
                  {renderAnswerText(q.type, q.options, q.studentAnswer)}
                </p>
                {q.gradingMode === "AUTO" && renderCorrect(q) && (
                  <p className="mt-1 text-sm">
                    <span className="font-bold text-ink-muted">{t("result.correctAnswer")}: </span>
                    <span className="font-bold text-success">{renderCorrect(q)}</span>
                  </p>
                )}
                {q.teacherFeedbackUr && (
                  <p className="mt-1 text-sm">
                    <span className="font-bold text-ink-muted">{t("result.teacherFeedback")}: </span>
                    <span className="font-urdu" dir="rtl" lang="ur">{q.teacherFeedbackUr}</span>
                  </p>
                )}
                {q.explanationUr && (
                  <p className="font-urdu mt-3 border-t border-line pt-2 text-sm leading-7 text-ink-muted" dir="rtl" lang="ur">
                    {q.explanationUr}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    );
  }

  // ---------------------------------------------------------------- idle
  if (phase === "idle") {
    const open = attempts.find((a) => a.status === "IN_PROGRESS") ?? null;
    const shown = showLastResult ? lastResult : null;
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader title={<span className="font-urdu" dir="rtl" lang="ur">{meta.titleUr}</span>} />
          <CardBody className="space-y-4">
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-muted">
              <span>{scopeLabel[meta.scope] ?? meta.scope}</span>
              <span className="tabular-nums">{t("metaCard.timeLimit", { minutes: meta.timeLimitMinutes })}</span>
              <span className="tabular-nums">{t("metaCard.totalMarks", { marks: meta.totalMarks })}</span>
              <span className="tabular-nums">{t("metaCard.passingScore", { marks: meta.passingScore })}</span>
              <span className="tabular-nums">
                {meta.maxAttempts > 0
                  ? t("metaCard.attemptsLimited", { used: attempts.filter((a) => a.status !== "IN_PROGRESS").length, max: meta.maxAttempts })
                  : t("metaCard.attemptsUnlimited", { used: attempts.filter((a) => a.status !== "IN_PROGRESS").length })}
              </span>
            </div>
            <p className="text-sm leading-7 text-ink-muted">{t("metaCard.gradingNote")}</p>
            {meta.retakePolicyUr && (
              <p className="font-urdu text-sm leading-7 text-ink" dir="rtl" lang="ur">{meta.retakePolicyUr}</p>
            )}
            {open && (
              <p className="rounded-md border-s-4 border border-warning/50 bg-warning/5 px-4 py-2 text-sm text-ink">
                {t("openAttemptNote")}
              </p>
            )}
            {startError && <p className="text-sm font-bold text-danger">{startError}</p>}
            <button
              type="button"
              onClick={() => void start()}
              disabled={starting}
              className="rounded-md bg-primary px-6 py-2.5 text-base font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50"
            >
              {starting ? tCommon("saving") : open ? t("resume") : t("start")}
            </button>
          </CardBody>
        </Card>

        {lastResult && (
          <Card>
            <CardHeader
              title={t("attemptsTitle")}
              action={
                <button
                  type="button"
                  onClick={() => setShowLastResult((v) => !v)}
                  className="rounded-md border border-line px-4 py-1.5 text-sm hover:bg-surface-alt"
                >
                  {showLastResult ? t("hideLastResult") : t("viewLastResult")}
                </button>
              }
            />
            {shown && (
              <CardBody className="space-y-2 border-b border-line/70 text-sm">
                <p className="text-2xl font-bold tabular-nums text-accent">
                  {shown.score ?? 0} / {shown.totalMarks}
                </p>
                <p>
                  {shown.status === "SUBMITTED" || shown.score === null
                    ? t("result.awaitingTitle")
                    : shown.passed
                      ? t("result.passed")
                      : t("result.failed")}
                </p>
              </CardBody>
            )}
            <CardBody>
              {attempts.length === 0 ? (
                <p className="text-sm text-ink-muted">{t("attemptsEmpty")}</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[28rem] text-sm">
                    <thead>
                      <tr className="border-b border-line text-start text-ink-muted">
                        <th className="px-2 py-2 text-start font-bold">{t("attempts.colAttempt")}</th>
                        <th className="px-2 py-2 text-start font-bold">{t("attempts.colDate")}</th>
                        <th className="px-2 py-2 text-start font-bold">{t("attempts.colStatus")}</th>
                        <th className="px-2 py-2 text-start font-bold">{t("attempts.colScore")}</th>
                        <th className="px-2 py-2 text-start font-bold">{t("attempts.colResult")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attempts.map((a) => (
                        <tr key={a.id} className="border-b border-line/60">
                          <td className="px-2 py-2 tabular-nums">{a.attemptNumber}</td>
                          <td className="px-2 py-2 tabular-nums">
                            {new Date(a.submittedAt ?? a.startedAt).toLocaleDateString(dateLocale)}
                          </td>
                          <td className="px-2 py-2">{statusLabel[a.status] ?? a.status}</td>
                          <td className="px-2 py-2 tabular-nums">{a.score ?? "—"}</td>
                          <td className="px-2 py-2">
                            {a.passed === null ? "—" : a.passed ? t("result.passed") : t("result.failed")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardBody>
          </Card>
        )}
      </div>
    );
  }

  // ---------------------------------------------------------------- active
  if (!question || !attempt) return null;

  const leftOptions = question.options.filter((o) => o.matchingKey === "L");
  const rightOptions = question.options.filter((o) => o.matchingKey === "R");
  const shuffledRight = useMemo === null ? rightOptions : seededShuffle(rightOptions, attempt.id);

  const matchingAnswer = (answers[question.id] as { pairs: Record<string, string> } | undefined)?.pairs ?? {};
  const structuredLabels =
    question.type === "IRAB"
      ? [t("irabLabels.raf"), t("irabLabels.nasb"), t("irabLabels.jarr")]
      : question.type === "SARF_CONJUGATION"
        ? [t("sarfLabels.past"), t("sarfLabels.present"), t("sarfLabels.imperative"), t("sarfLabels.masdar")]
        : [t("grammarLabels.sentenceType"), t("grammarLabels.subject"), t("grammarLabels.predicate")];
  const structuredValue = (answers[question.id] as { lines: string[] } | undefined)?.lines ?? ["", "", "", ""].slice(0, structuredLabels.length);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]" dir="rtl">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface-raised px-5 py-3 shadow-card">
          <span className="text-base text-ink-muted tabular-nums">
            {t("player.questionOf", { current: current + 1, total: questions.length })}
          </span>
          {secondsLeft !== null && (
            <span
              className={`rounded-full px-4 py-1.5 text-base font-bold tabular-nums ${
                secondsLeft < 60 ? "bg-danger/10 text-danger" : "bg-primary/10 text-primary"
              }`}
              aria-live="polite"
              aria-label={t("timer.timeRemaining")}
            >
              {fmt(secondsLeft)}
            </span>
          )}
          <span className="w-full text-xs text-ink-muted">
            {saving
              ? t("autosave.saving")
              : autosaveError
                ? t("autosave.error")
                : savedAt
                  ? t("autosave.savedAt", { time: new Date(savedAt).toLocaleTimeString(dateLocale) })
                  : t("autosave.note")}
          </span>
        </div>

        <ProgressBar value={Math.round((answeredCount / questions.length) * 100)} />

        <fieldset className="rounded-lg border border-line bg-surface-raised px-5 py-5 shadow-card" dir="rtl">
          <legend className="sr-only">{t("player.questionOf", { current: current + 1, total: questions.length })}</legend>
          <p className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <span className="rounded-full bg-surface-alt px-2.5 py-0.5">{typeLabel(question.type)}</span>
            {question.gradingMode === "RUBRIC" && <span>{t("input.rubricNote")}</span>}
            {(question.type === "MCQ" || question.type === "TRUE_FALSE") && <span>{t("input.keyboardHint")}</span>}
          </p>
          <p className="text-lg font-bold leading-9 font-urdu" dir="rtl" lang="ur">{question.bodyUr}</p>
          {question.bodyAr && (
            <p dir="rtl" lang="ar" className="font-arabic mt-3 rounded-md bg-surface-alt px-4 py-3 text-2xl leading-[2.2]">
              {question.bodyAr}
            </p>
          )}

          <div className="mt-4 space-y-2.5">
            {/* MCQ / TRUE_FALSE — { index } */}
            {(question.type === "MCQ" || question.type === "TRUE_FALSE") &&
              question.options.map((opt, i) => {
                const sel = (answers[question.id] as { index: number } | undefined)?.index;
                return (
                  <label
                    key={opt.id}
                    className={`flex cursor-pointer items-center gap-3 rounded-md border px-4 py-3 text-base transition-colors ${
                      sel === i ? "border-primary bg-primary/10" : "border-line bg-surface-raised hover:bg-surface-alt/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name={question.id}
                      checked={sel === i}
                      onChange={() => setAnswer(question.id, { index: i })}
                      className="size-4"
                    />
                    <span className="font-urdu" dir="rtl" lang="ur">{opt.optionTextUr}</span>
                  </label>
                );
              })}

            {/* MULTI_SELECT — { indexes } */}
            {question.type === "MULTI_SELECT" && (
              <>
                <p className="text-sm text-ink-muted">{t("input.multiSelectHint")}</p>
                {question.options.map((opt, i) => {
                  const sel = (answers[question.id] as { indexes: number[] } | undefined)?.indexes ?? [];
                  return (
                    <label
                      key={opt.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-md border px-4 py-3 text-base transition-colors ${
                        sel.includes(i) ? "border-primary bg-primary/10" : "border-line bg-surface-raised hover:bg-surface-alt/50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={sel.includes(i)}
                        onChange={() =>
                          setAnswer(question.id, {
                            indexes: sel.includes(i) ? sel.filter((x) => x !== i) : [...sel, i],
                          })
                        }
                        className="size-4"
                      />
                      <span className="font-urdu" dir="rtl" lang="ur">{opt.optionTextUr}</span>
                    </label>
                  );
                })}
              </>
            )}

            {/* single-line text — { text } */}
            {SINGLE_LINE.has(question.type) && (
              <input
                type="text"
                dir="rtl"
                lang="ur"
                value={(answers[question.id] as { text: string } | undefined)?.text ?? ""}
                onChange={(e) => setAnswer(question.id, { text: e.target.value })}
                placeholder={t("input.textPlaceholder")}
                className="w-full rounded-md border border-line bg-surface-raised px-4 py-3 text-base font-urdu focus:border-primary focus:outline-none"
              />
            )}

            {/* descriptive — { text } */}
            {DESCRIPTIVE_TEXT.has(question.type) && (
              <textarea
                dir="rtl"
                lang="ur"
                rows={question.type === "ESSAY" || question.type === "LONG_ANSWER" ? 8 : 5}
                value={(answers[question.id] as { text: string } | undefined)?.text ?? ""}
                onChange={(e) => setAnswer(question.id, { text: e.target.value })}
                placeholder={t("input.answerPlaceholder")}
                className="w-full rounded-md border border-line bg-surface-raised px-4 py-3 text-base leading-8 font-urdu focus:border-primary focus:outline-none"
              />
            )}

            {/* structured (i'rab / sarf / grammar) — { lines } */}
            {STRUCTURED.has(question.type) && (
              <div className="space-y-2">
                <p className="text-sm text-ink-muted">{t("input.structuredNote")}</p>
                {structuredLabels.map((label, i) => (
                  <label key={label} className="flex flex-wrap items-center gap-3 rounded-md border border-line bg-surface-raised px-4 py-2">
                    <span className="min-w-24 text-sm font-bold font-urdu" dir="rtl" lang="ur">{label}:</span>
                    <input
                      type="text"
                      dir="rtl"
                      lang="ar"
                      value={structuredValue[i] ?? ""}
                      onChange={(e) => {
                        const lines = structuredLabels.map((_, j) => structuredValue[j] ?? "");
                        lines[i] = e.target.value;
                        setAnswer(question.id, { lines });
                      }}
                      className="min-w-0 flex-1 rounded-md border border-line bg-surface-raised px-3 py-2 text-base font-arabic focus:border-primary focus:outline-none"
                    />
                  </label>
                ))}
              </div>
            )}

            {/* MATCHING — { pairs } */}
            {question.type === "MATCHING" && (
              <>
                <p className="text-sm text-ink-muted">{t("input.matchingHint")}</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    {leftOptions.map((l) => {
                      const paired = matchingAnswer[l.id];
                      return (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => {
                            const pairs = { ...matchingAnswer };
                            delete pairs[l.id];
                            setAnswer(question.id, { pairs });
                          }}
                          className={`w-full rounded-md border px-4 py-3 text-start text-base transition-colors ${
                            paired ? "border-primary bg-primary/10" : "border-line bg-surface-raised hover:bg-surface-alt/50"
                          }`}
                        >
                          <span className="font-urdu" dir="rtl" lang="ur">{l.optionTextUr}</span>
                          {paired && (
                            <span className="mt-1 block text-xs text-ink-muted">
                              <span className="font-urdu" dir="rtl" lang="ur">
                                {question.options.find((o) => o.id === paired)?.optionTextUr ?? "—"}
                              </span>
                              {" · "}
                              {t("input.matchingClear")}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <div className="space-y-2">
                    {shuffledRight.map((r) => {
                      const usedBy = leftOptions.find((l) => matchingAnswer[l.id] === r.id);
                      const pairedLeft = leftOptions.find((l) => matchingAnswer[l.id] === r.id && true);
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => {
                            if (usedBy) {
                              const pairs = { ...matchingAnswer };
                              delete pairs[usedBy.id];
                              setAnswer(question.id, { pairs });
                            } else {
                              const free = leftOptions.find((l) => !matchingAnswer[l.id]);
                              if (free) setAnswer(question.id, { pairs: { ...matchingAnswer, [free.id]: r.id } });
                            }
                          }}
                          className={`w-full rounded-md border px-4 py-3 text-start text-base transition-colors ${
                            pairedLeft ? "border-success/60 bg-success/10" : "border-line bg-surface-raised hover:bg-surface-alt/50"
                          }`}
                        >
                          <span className="font-urdu" dir="rtl" lang="ur">{r.optionTextUr}</span>
                          {pairedLeft && (
                            <span className="mt-1 block text-xs font-urdu text-ink-muted" dir="rtl" lang="ur">
                              {pairedLeft.optionTextUr}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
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
          {current < questions.length - 1 ? (
            <button
              type="button"
              onClick={() => setCurrent((c) => Math.min(questions.length - 1, c + 1))}
              className="rounded-md bg-primary px-5 py-2 text-base text-on-primary hover:bg-primary-soft"
            >
              {tCommon("next")}{" "}
              <span aria-hidden className="ltr:hidden">←</span>
              <span aria-hidden className="rtl:hidden">→</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              disabled={answeredCount === 0 || submitting}
              className="rounded-md bg-accent px-5 py-2 text-base text-white hover:bg-accent-strong disabled:opacity-40"
            >
              {t("submit.button")}
            </button>
          )}
        </div>
        {autoSubmitted && <p className="text-sm font-bold text-danger">{t("submit.timeExpired")}</p>}
        {submitError && <p className="text-sm text-danger">{submitError}</p>}
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-lg border border-line bg-surface-raised p-4 shadow-card">
          <p className="mb-3 text-sm font-bold text-ink-muted">{t("player.questionMap")}</p>
          <div className="grid grid-cols-6 gap-2 lg:grid-cols-3">
            {questions.map((q, i) => (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrent(i)}
                aria-label={
                  t("player.questionMapAria", { number: i + 1 }) +
                  (hasAnswer(answers[q.id]) ? ` — ${t("player.answeredAria")}` : ` — ${t("player.unansweredAria")}`)
                }
                className={`aspect-square rounded-md text-base tabular-nums ${
                  i === current
                    ? "bg-primary text-on-primary"
                    : hasAnswer(answers[q.id])
                      ? "bg-primary/15 text-primary"
                      : "bg-surface-alt text-ink-muted"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-ink-muted tabular-nums">
            {t("player.answersSummary", { answered: answeredCount, total: questions.length })}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          disabled={answeredCount === 0 || submitting}
          className="w-full rounded-md border border-accent/60 bg-accent/10 px-4 py-2.5 text-base font-bold text-accent transition-colors hover:bg-accent/20 disabled:opacity-40"
        >
          {t("submit.button")}
        </button>
      </aside>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={t("submit.confirmTitle")}
        footer={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void submit()}
              disabled={submitting}
              className="rounded-md bg-accent px-5 py-2 text-base font-bold text-white hover:bg-accent-strong disabled:opacity-50"
            >
              {submitting ? t("submit.sending") : t("submit.confirm")}
            </button>
            <button
              type="button"
              onClick={() => setConfirmOpen(false)}
              className="rounded-md border border-line px-5 py-2 text-base hover:bg-surface-alt"
            >
              {t("submit.keepAnswering")}
            </button>
          </div>
        }
      >
        <p className="text-base">{t("submit.confirmBody", { answered: answeredCount, total: questions.length })}</p>
      </Modal>
    </div>
  );
}
