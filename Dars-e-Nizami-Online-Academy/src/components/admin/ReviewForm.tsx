"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { apiErrorMessage } from "@/lib/api-error";

/**
 * Review decision form (Prompt 6 §5): approve / reject / request corrections,
 * the verification checklist (Arabic quotations, Urdu translations, citations,
 * copyright) and block-anchored comments — PUT /api/admin/reviews. Interface
 * labels localised; the Urdu lesson title and comment stay RTL content.
 */

export interface ReviewTarget {
  assignmentId: string;
  reviewType: "ACADEMIC" | "LANGUAGE_AR" | "LANGUAGE_UR";
  lessonTitleUr: string;
  lessonCode: string;
  blockCount: number;
}

export function ReviewForm({ target }: { target: ReviewTarget }) {
  const router = useRouter();
  const t = useTranslations("admin.reviews.form");
  const tCommon = useTranslations("admin.common");
  const tCommentTypes = useTranslations("admin.reviews.commentTypes");
  const tErrors = useTranslations("errors");
  const [outcome, setOutcome] = useState<"APPROVED" | "REJECTED" | "CORRECTIONS_REQUESTED">("APPROVED");
  const [checks, setChecks] = useState({
    arabicQuotationVerified: false,
    urduTranslationVerified: false,
    citationsVerified: false,
    copyrightVerified: false,
  });
  const [commentType, setCommentType] = useState<
    "GENERAL" | "QUOTATION_CHECK" | "TRANSLATION_CHECK" | "CITATION_CHECK" | "COPYRIGHT_CHECK"
  >("GENERAL");
  const [blockOrderIndex, setBlockOrderIndex] = useState("");
  const [commentUr, setCommentUr] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const outcomeLabels: Record<typeof outcome, string> = {
    APPROVED: tCommon("outcome.APPROVED"),
    REJECTED: tCommon("outcome.REJECTED"),
    CORRECTIONS_REQUESTED: tCommon("outcome.CORRECTIONS_REQUESTED"),
  };
  const commentTypeLabels: Record<typeof commentType, string> = {
    GENERAL: tCommentTypes("GENERAL"),
    QUOTATION_CHECK: tCommentTypes("QUOTATION_CHECK"),
    TRANSLATION_CHECK: tCommentTypes("TRANSLATION_CHECK"),
    CITATION_CHECK: tCommentTypes("CITATION_CHECK"),
    COPYRIGHT_CHECK: tCommentTypes("COPYRIGHT_CHECK"),
  };

  const reviewTypeLabels: Record<ReviewTarget["reviewType"], string> = {
    ACADEMIC: tCommon("reviewType.ACADEMIC"),
    LANGUAGE_AR: tCommon("reviewType.LANGUAGE_AR"),
    LANGUAGE_UR: tCommon("reviewType.LANGUAGE_UR"),
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assignmentId: target.assignmentId,
          outcome,
          ...checks,
          ...(commentUr.trim()
            ? {
                commentUr,
                commentType,
                ...(blockOrderIndex ? { blockOrderIndex: Number(blockOrderIndex) } : {}),
              }
            : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setMessage({ kind: "err", text: apiErrorMessage(data) ?? tErrors("network") });
        return;
      }
      setMessage({ kind: "ok", text: t("success") });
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
    <form
      onSubmit={submit}
      className="rounded-lg border border-line bg-surface-raised p-5 shadow-card"
    >
      <h3 className="text-base font-bold text-primary" dir="rtl" lang="ur">
        <span className="font-urdu">{target.lessonTitleUr}</span>{" "}
        <span className="font-latin text-xs font-normal text-ink-muted">({target.lessonCode})</span>
      </h3>
      <p className="mt-1 text-xs text-ink-muted">
        {reviewTypeLabels[target.reviewType]} · {t("blockCount", { count: target.blockCount })}
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {(Object.keys(outcomeLabels) as (keyof typeof outcomeLabels)[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setOutcome(key)}
            className={`rounded-full px-4 py-1.5 text-sm font-bold ${
              outcome === key
                ? key === "APPROVED"
                  ? "bg-success text-white"
                  : key === "REJECTED"
                    ? "bg-danger text-white"
                    : "bg-warning text-white"
                : "bg-surface-alt text-ink hover:bg-primary/10"
            }`}
          >
            {outcomeLabels[key]}
          </button>
        ))}
      </div>

      {/* verification checklist */}
      <fieldset className="mt-4">
        <legend className="text-sm font-bold">{t("checklist")}</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {(
            [
              ["arabicQuotationVerified", t("checklistItems.arabicQuotation")],
              ["urduTranslationVerified", t("checklistItems.urduTranslation")],
              ["citationsVerified", t("checklistItems.citations")],
              ["copyrightVerified", t("checklistItems.copyright")],
            ] as const
          ).map(([key, text]) => (
            <label key={key} className="flex items-start gap-2 rounded-md bg-surface-alt/50 px-3 py-2 text-sm leading-6">
              <input
                type="checkbox"
                checked={checks[key]}
                onChange={(e) => setChecks((c) => ({ ...c, [key]: e.target.checked }))}
                className="mt-1.5"
              />
              <span>{text}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* block-anchored comment */}
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <label className="space-y-1">
          <span className="block text-sm font-bold">{t("commentType")}</span>
          <select className={input} value={commentType} onChange={(e) => setCommentType(e.target.value as typeof commentType)}>
            {(Object.keys(commentTypeLabels) as (keyof typeof commentTypeLabels)[]).map((key) => (
              <option key={key} value={key}>
                {commentTypeLabels[key]}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className="block text-sm font-bold">{t("blockNumber")}</span>
          <input
            type="number"
            min={1}
            max={target.blockCount || 1}
            className={input}
            value={blockOrderIndex}
            onChange={(e) => setBlockOrderIndex(e.target.value)}
            placeholder={t("blockNumberPlaceholder")}
          />
        </label>
        <label className="space-y-1 md:col-span-3">
          <span className="block text-sm font-bold">{t("commentLabel")}</span>
          <textarea
            rows={2}
            dir="rtl"
            lang="ur"
            className={`${input} font-urdu`}
            value={commentUr}
            onChange={(e) => setCommentUr(e.target.value)}
            placeholder={t("commentPlaceholder")}
          />
        </label>
      </div>

      {message && (
        <p
          className={`mt-3 rounded-md px-3 py-2 text-sm font-bold ${
            message.kind === "ok" ? "bg-success/10 text-success" : "bg-danger/10 text-danger"
          }`}
        >
          {message.text}
        </p>
      )}

      <button
        disabled={busy}
        className="mt-4 rounded-md bg-primary px-5 py-2 font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50"
      >
        {t("submit")}
      </button>
    </form>
  );
}
