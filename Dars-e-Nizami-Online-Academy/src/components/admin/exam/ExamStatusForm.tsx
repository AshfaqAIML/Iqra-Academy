"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { apiErrorMessage } from "@/lib/api-error";
import { EXAMINATION_STATUSES } from "@/lib/constants/assessment";

/**
 * Examination status switch (exam CMS §2) — PATCH /api/admin/exams?id=<id>
 * with {status: DRAFT|ACTIVE|ARCHIVED}. The current status is highlighted;
 * the API re-verifies the permission (exam.create).
 */
export function ExamStatusForm({ examId, status }: { examId: string; status: string }) {
  const router = useRouter();
  const t = useTranslations("admin.exams.statusForm");
  const tCommon = useTranslations("admin.common");
  const tErrors = useTranslations("errors");
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const change = async (next: string) => {
    if (next === status) return;
    setBusy(next);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/exams?id=${encodeURIComponent(examId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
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
      setBusy(null);
    }
  };

  return (
    <div className="space-y-1">
      <div className="flex flex-wrap gap-1">
        {EXAMINATION_STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            disabled={busy !== null || s === status}
            onClick={() => change(s)}
            title={t("hint")}
            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
              s === status
                ? "bg-primary text-on-primary"
                : "bg-surface-alt text-ink hover:bg-primary/10"
            } disabled:opacity-60`}
          >
            {tCommon(`examStatus.${s}`)}
          </button>
        ))}
      </div>
      {message && (
        <p
          className={`text-xs font-bold ${
            message.kind === "ok" ? "text-success" : "text-danger"
          }`}
        >
          {message.text}
        </p>
      )}
    </div>
  );
}
