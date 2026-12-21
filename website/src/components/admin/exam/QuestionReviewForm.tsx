"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { apiErrorMessage } from "@/lib/api-error";

/**
 * Bank-question review actions (exam CMS §1): approve / reject with an
 * optional Urdu note — PATCH /api/admin/exams/questions (review.academic).
 * Only APPROVED questions can be assembled into examinations.
 */
export function QuestionReviewForm({ questionId }: { questionId: string }) {
  const router = useRouter();
  const t = useTranslations("admin.questions.reviewForm");
  const tErrors = useTranslations("errors");
  const [noteUr, setNoteUr] = useState("");
  const [busy, setBusy] = useState<"APPROVED" | "REJECTED" | null>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const decide = async (reviewStatus: "APPROVED" | "REJECTED") => {
    setBusy(reviewStatus);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/exams/questions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId,
          reviewStatus,
          ...(noteUr.trim() ? { noteUr } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setMessage({ kind: "err", text: apiErrorMessage(data) ?? tErrors("network") });
        return;
      }
      setMessage({ kind: "ok", text: t("success") });
      setNoteUr("");
      router.refresh();
    } catch {
      setMessage({ kind: "err", text: tErrors("network") });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="rounded-md border border-line bg-surface-alt/40 p-3">
      <p className="text-sm font-bold">{t("title")}</p>
      <p className="mt-0.5 text-xs text-ink-muted">{t("hint")}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => decide("APPROVED")}
          className="rounded-md bg-success px-4 py-1.5 text-sm font-bold text-white hover:opacity-90 disabled:opacity-50"
        >
          {t("approve")}
        </button>
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => decide("REJECTED")}
          className="rounded-md bg-danger px-4 py-1.5 text-sm font-bold text-white hover:opacity-90 disabled:opacity-50"
        >
          {t("reject")}
        </button>
      </div>
      <textarea
        rows={2}
        dir="rtl"
        lang="ur"
        aria-label={t("note")}
        className="mt-2 w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-sm font-urdu focus:border-primary focus:outline-none"
        placeholder={t("notePlaceholder")}
        value={noteUr}
        onChange={(e) => setNoteUr(e.target.value)}
      />
      {message && (
        <p
          className={`mt-2 rounded-md px-3 py-2 text-sm font-bold ${
            message.kind === "ok" ? "bg-success/10 text-success" : "bg-danger/10 text-danger"
          }`}
        >
          {message.text}
        </p>
      )}
    </div>
  );
}
