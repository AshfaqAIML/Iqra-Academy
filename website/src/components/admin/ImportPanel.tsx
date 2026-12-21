"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { apiErrorMessage } from "@/lib/api-error";

/**
 * Bulk import panel (Prompt 6 §7): paste structured JSON, dry-run first —
 * row-level errors are reported before anything is written — then commit.
 * Existing records (slug/name/chapter collisions) are skipped, never
 * silently overwritten. Interface labels are localised; the JSON payload
 * surface stays LTR technical content.
 */

type Kind = "subjects" | "authors" | "books" | "chapters";

interface ReportRow {
  row: number;
  status: "ok" | "error" | "skipped-existing";
  message?: string;
}

interface ImportResult {
  mode: string;
  kind: Kind;
  total: number;
  imported: number;
  skipped: number;
  failed: number;
  reports: ReportRow[];
}

const EXAMPLES: Record<Kind, string> = {
  subjects: `[
  { "slug": "ilm-ul-faraid", "nameUr": "علم الفرائض", "nameEn": "Ilm al-Faraid", "groupKey": "FIQH", "descriptionUr": "میراث کے شرعی احکام کا علم" }
]`,
  authors: `[
  { "nameAr": "برهان الدين المرغيناني", "nameUr": "برہان الدین مرغینانی", "nameEn": "Burhan al-Din al-Marghinani" }
]`,
  books: `[
  { "slug": "al-hidayah-new", "titleAr": "الهدایة", "titleUr": "الہدایہ", "authorNameUr": "برہان الدین مرغینانی", "subjectSlug": "hanafi-fiqh", "descriptionUr": "فقہِ حنفی کا معروف متن — درآمد آزمائش۔" }
]`,
  chapters: `[
  { "bookSlug": "mizan-as-sarf", "orderIndex": 4, "titleUr": "بابِ چہارم" }
]`,
};

export function ImportPanel() {
  const t = useTranslations("admin.import");
  const tCommon = useTranslations("admin.common");
  const tErrors = useTranslations("errors");
  const [kind, setKind] = useState<Kind>("subjects");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const kindLabels: Record<Kind, string> = {
    subjects: t("kinds.subjects"),
    authors: t("kinds.authors"),
    books: t("kinds.books"),
    chapters: t("kinds.chapters"),
  };

  const run = async (mode: "dry-run" | "commit") => {
    setBusy(true);
    setError(null);
    setResult(null);
    let records: unknown;
    try {
      records = JSON.parse(text);
    } catch {
      setError(t("invalidJson"));
      setBusy(false);
      return;
    }
    try {
      const res = await fetch("/api/admin/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, kind, records }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(apiErrorMessage(data) ?? tErrors("network"));
        return;
      }
      setResult(data.data as ImportResult);
    } catch {
      setError(tErrors("network"));
    } finally {
      setBusy(false);
    }
  };

  const input =
    "w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base focus:border-primary focus:outline-none";

  return (
    <div className="space-y-5">
      <section className="rounded-lg border border-line bg-surface-raised p-5 shadow-card">
        <label className="mb-2 block space-y-1">
          <span className="block text-sm font-bold">{t("recordKind")}</span>
          <select className={input} value={kind} onChange={(e) => { setKind(e.target.value as Kind); setResult(null); }}>
            {(Object.keys(kindLabels) as Kind[]).map((k) => (
              <option key={k} value={k}>
                {kindLabels[k]}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1">
          <span className="block text-sm font-bold">{t("jsonLabel")}</span>
          <textarea
            dir="ltr"
            rows={10}
            className="w-full rounded-md border border-line bg-surface-raised px-3 py-2 font-latin text-sm leading-6 focus:border-primary focus:outline-none"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={EXAMPLES[kind]}
          />
        </label>
        <button
          type="button"
          className="mt-2 text-xs font-bold text-accent hover:underline"
          onClick={() => setText(EXAMPLES[kind])}
        >
          {t("fillSample")}
        </button>

        {error && (
          <p role="alert" className="mt-3 rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={busy || !text.trim()}
            onClick={() => run("dry-run")}
            className="rounded-md border border-primary/40 px-5 py-2 font-bold text-primary hover:bg-primary/5 disabled:opacity-50"
          >
            {t("dryRun")}
          </button>
          <button
            type="button"
            disabled={busy || !text.trim()}
            onClick={() => run("commit")}
            className="rounded-md bg-primary px-5 py-2 font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50"
          >
            {t("commit")}
          </button>
        </div>
      </section>

      {result && (
        <section className="rounded-lg border border-line bg-surface-raised p-5 shadow-card" aria-live="polite">
          <h2 className="text-lg font-bold text-primary">
            {t("resultTitle", {
              mode: result.mode === "dry-run" ? t("modeDryRun") : t("modeCommit"),
              kind: kindLabels[result.kind],
            })}
          </h2>
          <div className="mt-2 flex flex-wrap gap-2 text-sm">
            <span className="rounded-full bg-surface-alt px-3 py-1">{t("total", { count: result.total })}</span>
            <span className="rounded-full bg-success/10 px-3 py-1 font-bold text-success">
              {t("imported", { count: result.imported })}
            </span>
            <span className="rounded-full bg-warning/10 px-3 py-1 font-bold text-warning">
              {t("skipped", { count: result.skipped })}
            </span>
            <span className="rounded-full bg-danger/10 px-3 py-1 font-bold text-danger">
              {t("failed", { count: result.failed })}
            </span>
          </div>
          {result.reports.filter((r) => r.status !== "ok").length > 0 && (
            <div className="mt-4 overflow-x-auto rounded-md border border-line">
              <table className="w-full text-sm">
                <caption className="sr-only">{t("reportCaption")}</caption>
                <thead className="bg-surface-alt">
                  <tr>
                    <th scope="col" className="px-3 py-2 text-start font-bold">{t("row")}</th>
                    <th scope="col" className="px-3 py-2 text-start font-bold">{tCommon("statusLabel")}</th>
                    <th scope="col" className="px-3 py-2 text-start font-bold">{t("detail")}</th>
                  </tr>
                </thead>
                <tbody>
                  {result.reports
                    .filter((r) => r.status !== "ok")
                    .map((r) => (
                      <tr key={r.row} className="border-t border-line/80">
                        <td className="px-3 py-2 tabular-nums">{r.row}</td>
                        <td className="px-3 py-2">
                          {r.status === "error" ? t("rowError") : t("rowSkipped")}
                        </td>
                        <td className="px-3 py-2">{r.message ?? "—"}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="mt-3 text-xs leading-6 text-ink-muted">
            {t("note")}
          </p>
        </section>
      )}
    </div>
  );
}
