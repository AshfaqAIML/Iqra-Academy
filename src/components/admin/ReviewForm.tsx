"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Review decision form (Prompt 6 §5): approve / reject / request corrections,
 * the verification checklist (Arabic quotations, Urdu translations, citations,
 * copyright) and block-anchored comments — PUT /api/admin/reviews.
 */

export interface ReviewTarget {
  assignmentId: string;
  reviewType: "ACADEMIC" | "LANGUAGE_AR" | "LANGUAGE_UR";
  lessonTitleUr: string;
  lessonCode: string;
  blockCount: number;
}

const OUTCOMES = [
  { key: "APPROVED", label: "منظور" },
  { key: "REJECTED", label: "مسترد" },
  { key: "CORRECTIONS_REQUESTED", label: "تصحیح طلب" },
] as const;

const COMMENT_TYPES = [
  { key: "GENERAL", label: "عمومی" },
  { key: "QUOTATION_CHECK", label: "عربی اقتباس" },
  { key: "TRANSLATION_CHECK", label: "اردو ترجمہ" },
  { key: "CITATION_CHECK", label: "حوالہ" },
  { key: "COPYRIGHT_CHECK", label: "کاپی رائٹ" },
] as const;

export function ReviewForm({ target }: { target: ReviewTarget }) {
  const router = useRouter();
  const [outcome, setOutcome] = useState<(typeof OUTCOMES)[number]["key"]>("APPROVED");
  const [checks, setChecks] = useState({
    arabicQuotationVerified: false,
    urduTranslationVerified: false,
    citationsVerified: false,
    copyrightVerified: false,
  });
  const [commentType, setCommentType] = useState<(typeof COMMENT_TYPES)[number]["key"]>("GENERAL");
  const [blockOrderIndex, setBlockOrderIndex] = useState("");
  const [commentUr, setCommentUr] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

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
        setMessage({ kind: "err", text: data.errorUr ?? data.error ?? "فیصلہ محفوظ نہیں ہوا" });
        return;
      }
      setMessage({ kind: "ok", text: "جائزے کا فیصلہ محفوظ ہو گیا" });
      router.refresh();
    } catch {
      setMessage({ kind: "err", text: "رابطہ ناکام رہا" });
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
      <h3 className="text-base font-bold text-primary">
        {target.lessonTitleUr}{" "}
        <span className="font-latin text-xs font-normal text-ink-muted">({target.lessonCode})</span>
      </h3>
      <p className="mt-1 text-xs text-ink-muted">
        {target.reviewType === "ACADEMIC" ? "علمی جائزہ" : "لسانی جائزہ"} · {target.blockCount} بلاکس
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {OUTCOMES.map((o) => (
          <button
            key={o.key}
            type="button"
            onClick={() => setOutcome(o.key)}
            className={`rounded-full px-4 py-1.5 text-sm font-bold ${
              outcome === o.key
                ? o.key === "APPROVED"
                  ? "bg-success text-white"
                  : o.key === "REJECTED"
                    ? "bg-danger text-white"
                    : "bg-warning text-white"
                : "bg-surface-alt text-ink hover:bg-primary/10"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>

      {/* verification checklist */}
      <fieldset className="mt-4">
        <legend className="text-sm font-bold">تصدیقی چیک لسٹ</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {(
            [
              ["arabicQuotationVerified", "عربی اقتباسات اصل مصادر سے مطابقت شدہ"],
              ["urduTranslationVerified", "اردو ترجمے لفظ بہ لفظ درست"],
              ["citationsVerified", "علمی حوالے مکمل و درست"],
              ["copyrightVerified", "کاپی رائٹ و استعمال کی اجازت تشخیص شدہ"],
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
          <span className="block text-sm font-bold">تبصرے کی قسم</span>
          <select className={input} value={commentType} onChange={(e) => setCommentType(e.target.value as typeof commentType)}>
            {COMMENT_TYPES.map((c) => (
              <option key={c.key} value={c.key}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className="block text-sm font-bold">بلاک نمبر (اختیاری)</span>
          <input
            type="number"
            min={1}
            max={target.blockCount || 1}
            className={input}
            value={blockOrderIndex}
            onChange={(e) => setBlockOrderIndex(e.target.value)}
            placeholder="مثلاً 3"
          />
        </label>
        <label className="space-y-1 md:col-span-3">
          <span className="block text-sm font-bold">تبصرہ (اردو)</span>
          <textarea
            rows={2}
            className={input}
            value={commentUr}
            onChange={(e) => setCommentUr(e.target.value)}
            placeholder="وہ جگہ جہاں تصحیح درکار ہے…"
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
        فیصلہ محفوظ کریں
      </button>
    </form>
  );
}
