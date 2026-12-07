"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { apiErrorMessage } from "@/lib/api-error";

/**
 * Teacher grade form for one descriptive (RUBRIC) answer (exam CMS §3) —
 * POST /api/admin/grading. The score is bounded by the question's allocated
 * marks (questionMarksFor of the exam's questionSelection); the attempt
 * finalises server-side once the last rubric answer is scored.
 */
export function GradeAnswerForm({ answerId, max }: { answerId: string; max: number }) {
  const router = useRouter();
  const t = useTranslations("admin.grading.form");
  const tErrors = useTranslations("errors");
  const [score, setScore] = useState("");
  const [feedbackUr, setFeedbackUr] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = Number(score);
    if (score === "" || Number.isNaN(value) || value < 0 || value > max) return;
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/grading", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answerId,
          teacherScore: value,
          ...(feedbackUr.trim() ? { teacherFeedbackUr: feedbackUr } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setMessage({ kind: "err", text: apiErrorMessage(data) ?? tErrors("network") });
        return;
      }
      setMessage({ kind: "ok", text: t("success") });
      setScore("");
      setFeedbackUr("");
      router.refresh();
    } catch {
      setMessage({ kind: "err", text: tErrors("network") });
    } finally {
      setBusy(false);
    }
  };

  const input =
    "w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none";

  return (
    <form onSubmit={submit} className="mt-3 flex flex-wrap items-end gap-3">
      <label className="space-y-1">
        <span className="block text-sm font-bold">{t("score", { max })}</span>
        <input
          required
          type="number"
          min={0}
          max={max}
          dir="ltr"
          className={`${input} w-28 tabular-nums`}
          value={score}
          onChange={(e) => setScore(e.target.value)}
        />
      </label>
      <label className="min-w-56 flex-1 space-y-1">
        <span className="block text-sm font-bold">{t("feedback")}</span>
        <input
          dir="rtl"
          lang="ur"
          className={`${input} font-urdu`}
          placeholder={t("feedbackPlaceholder")}
          value={feedbackUr}
          onChange={(e) => setFeedbackUr(e.target.value)}
        />
      </label>
      <button
        disabled={busy}
        className="rounded-md bg-primary px-5 py-2 font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50"
      >
        {t("submit")}
      </button>
      {message && (
        <p
          className={`w-full rounded-md px-3 py-2 text-sm font-bold ${
            message.kind === "ok" ? "bg-success/10 text-success" : "bg-danger/10 text-danger"
          }`}
        >
          {message.text}
        </p>
      )}
    </form>
  );
}
