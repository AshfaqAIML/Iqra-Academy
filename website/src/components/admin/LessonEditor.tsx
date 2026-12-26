"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { apiErrorMessage } from "@/lib/api-error";
import type { AppLocale } from "@/i18n/content";
import {
  LESSON_SECTION_KEYS,
  type LessonSectionKey,
} from "@/lib/constants/content";

/**
 * Full lesson block editor (Prompt 6 §4): all 17 typed blocks, structured
 * per-type fields, mixed RTL/LTR, add/remove/reorder, save (versions every
 * save) and submit for review — through the real admin APIs. Interface
 * chrome is localised; every Urdu/Arabic content surface keeps its own
 * dir/lang.
 */

export type BlockType =
  | "ARABIC_PASSAGE" | "URDU_TRANSLATION" | "EXPLANATION_UR" | "EXAMPLE"
  | "TABLE" | "DEFINITION" | "EXERCISE" | "GLOSSARY" | "SUMMARY"
  | "CALLOUT" | "FOOTNOTE" | "REFERENCE" | "EDITOR_NOTE" | "VIDEO"
  | "IMAGE" | "ATTACHMENT" | "MATH" | "NARRATORS";

export interface EditorBlock {
  key: string;
  type: BlockType;
  data: Record<string, unknown>;
  sectionKey?: LessonSectionKey; // Prompt 7 §4 — the 19-section structure
}

export interface LessonVersionRow {
  id: string;
  versionNumber: number;
  editorNameUr: string | null;
  changeSummaryUr: string | null;
  createdAt: string;
}

const input =
  "w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base leading-7 focus:border-primary focus:outline-none";
const label = "block text-sm font-bold";

export function LessonEditor({
  lessonId,
  initialTitle,
  initialStatus,
  initialBlocks,
  versions,
}: {
  lessonId: string;
  initialTitle: string;
  initialStatus: string;
  initialBlocks: EditorBlock[];
  versions: LessonVersionRow[];
}) {
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const t = useTranslations("admin.editor");
  const tCommon = useTranslations("admin.common");
  const tErrors = useTranslations("errors");
  const [title, setTitle] = useState(initialTitle);
  const [status] = useState(initialStatus);
  const [blocks, setBlocks] = useState<EditorBlock[]>(initialBlocks);
  const [newType, setNewType] = useState<BlockType>("EXPLANATION_UR");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const blockTypeLabels: Record<BlockType, string> = {
    ARABIC_PASSAGE: t("blockTypes.ARABIC_PASSAGE"),
    URDU_TRANSLATION: t("blockTypes.URDU_TRANSLATION"),
    EXPLANATION_UR: t("blockTypes.EXPLANATION_UR"),
    EXAMPLE: t("blockTypes.EXAMPLE"),
    TABLE: t("blockTypes.TABLE"),
    DEFINITION: t("blockTypes.DEFINITION"),
    EXERCISE: t("blockTypes.EXERCISE"),
    GLOSSARY: t("blockTypes.GLOSSARY"),
    SUMMARY: t("blockTypes.SUMMARY"),
    CALLOUT: t("blockTypes.CALLOUT"),
    FOOTNOTE: t("blockTypes.FOOTNOTE"),
    REFERENCE: t("blockTypes.REFERENCE"),
    EDITOR_NOTE: t("blockTypes.EDITOR_NOTE"),
    VIDEO: t("blockTypes.VIDEO"),
    IMAGE: t("blockTypes.IMAGE"),
    ATTACHMENT: t("blockTypes.ATTACHMENT"),
    MATH: t("blockTypes.MATH"),
    NARRATORS: t("blockTypes.NARRATORS"),
  };

  const sectionLabels: Record<LessonSectionKey, string> = {
    TITLE: t("sections.TITLE"),
    INTRODUCTION: t("sections.INTRODUCTION"),
    OBJECTIVES: t("sections.OBJECTIVES"),
    PREREQUISITES: t("sections.PREREQUISITES"),
    ARABIC_TEXT: t("sections.ARABIC_TEXT"),
    TRANSLATION: t("sections.TRANSLATION"),
    EXPLANATION: t("sections.EXPLANATION"),
    TERMS: t("sections.TERMS"),
    VOCABULARY: t("sections.VOCABULARY"),
    ANALYSIS: t("sections.ANALYSIS"),
    EXAMPLES: t("sections.EXAMPLES"),
    APPLICATIONS: t("sections.APPLICATIONS"),
    DISCUSSIONS: t("sections.DISCUSSIONS"),
    SUMMARY: t("sections.SUMMARY"),
    QUESTIONS: t("sections.QUESTIONS"),
    EXERCISES: t("sections.EXERCISES"),
    REFERENCES: t("sections.REFERENCES"),
    FURTHER_READING: t("sections.FURTHER_READING"),
    OPTIONAL_VIDEO: t("sections.OPTIONAL_VIDEO"),
  };

  const statusLabels: Record<string, string> = {
    DRAFT: tCommon("status.DRAFT"),
    SUBMITTED_FOR_REVIEW: tCommon("status.SUBMITTED_FOR_REVIEW"),
    ACADEMIC_REVIEW: tCommon("status.ACADEMIC_REVIEW"),
    LANGUAGE_REVIEW: tCommon("status.LANGUAGE_REVIEW"),
    APPROVED: tCommon("status.APPROVED"),
    PUBLISHED: tCommon("status.PUBLISHED"),
    RETIRED: tCommon("status.RETIRED"),
  };

  const arabicOrders = useMemo(
    () => blocks.map((b, i) => (b.type === "ARABIC_PASSAGE" ? i + 1 : 0)).filter(Boolean),
    [blocks],
  );

  const serialize = () => {
    // editor rows → API payloads (lines → arrays)
    return blocks.map((b) => {
      const d = { ...b.data };
      if (b.type === "EXAMPLE" || b.type === "GLOSSARY") {
        d.items = String(d.items ?? "")
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean)
          .map((line) => {
            const [ar = "", ur = "", note] = line.split("|").map((x) => x.trim());
            return note ? { ar, ur, note } : { ar, ur };
          });
      } else if (b.type === "NARRATORS") {
        d.items = String(d.items ?? "")
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean)
          .map((line) => {
            const [nameAr = "", nameUr = "", roleUr] = line.split("|").map((x) => x.trim());
            return roleUr ? { nameAr, nameUr, roleUr } : { nameAr, nameUr };
          });
      } else if (b.type === "TABLE") {
        d.headers = String(d.headers ?? "")
          .split("|")
          .map((x) => x.trim())
          .filter(Boolean);
        d.rows = String(d.rows ?? "")
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean)
          .map((line) => line.split("|").map((x) => x.trim()));
      } else if (b.type === "SUMMARY") {
        d.points = String(d.points ?? "")
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean);
      }
      for (const [k, v] of Object.entries(d)) {
        if (typeof v === "string" && /^\d+$/.test(v) && k !== "videoId") {
          const n = Number(v);
          if (Number.isSafeInteger(n)) d[k] = n;
        }
      }
      if (b.type === "URDU_TRANSLATION") {
        d.arabicBlockOrder = Number(d.arabicBlockOrder) || 1;
      }
      return { type: b.type, data: d, sectionKey: b.sectionKey };
    });
  };

  const save = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/lessons/${lessonId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ titleUr: title, blocks: serialize() }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setMessage({ kind: "err", text: apiErrorMessage(data) ?? tErrors("network") });
        return;
      }
      setMessage({ kind: "ok", text: t("savedVersion", { number: data.data?.lessonVersion ?? "?" }) });
      router.refresh();
    } catch {
      setMessage({ kind: "err", text: tErrors("network") });
    } finally {
      setBusy(false);
    }
  };

  const transition = async (to: string) => {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/lessons/${lessonId}/transition`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setMessage({ kind: "err", text: apiErrorMessage(data) ?? tErrors("network") });
        return;
      }
      setMessage({ kind: "ok", text: t("statusChanged") });
      router.refresh();
    } catch {
      setMessage({ kind: "err", text: tErrors("network") });
    } finally {
      setBusy(false);
    }
  };

  const restore = async (versionNumber: number) => {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/lessons/${lessonId}/restore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ versionNumber }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setMessage({ kind: "err", text: apiErrorMessage(data) ?? tErrors("network") });
        return;
      }
      setMessage({ kind: "ok", text: t("restored", { number: versionNumber }) });
      router.refresh();
    } catch {
      setMessage({ kind: "err", text: tErrors("network") });
    } finally {
      setBusy(false);
    }
  };

  const addBlock = () => {
    const data: Record<string, unknown> =
      newType === "URDU_TRANSLATION"
        ? { textUr: "", arabicBlockOrder: arabicOrders[0] ?? 1 }
        : newType === "TABLE"
          ? { headers: "", rows: "" }
          : newType === "EXAMPLE" || newType === "GLOSSARY" || newType === "NARRATORS"
            ? { items: "" }
            : newType === "SUMMARY"
              ? { points: "" }
              : newType === "CALLOUT"
                ? { variant: "note", title: "", text: "" }
                : {};
    setBlocks((prev) => [...prev, { key: `b${Date.now()}`, type: newType, data }]);
  };

  const move = (i: number, dir: -1 | 1) => {
    setBlocks((prev) => {
      const j = i + dir;
      if (j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };

  const setField = (key: string, field: string, value: unknown) =>
    setBlocks((prev) =>
      prev.map((b) => (b.key === key ? { ...b, data: { ...b.data, [field]: value } } : b)),
    );

  return (
    <div className="grid gap-6 lg:grid-cols-[19rem_minmax(0,1fr)]">
      <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
        <div className="space-y-3 rounded-lg border border-line bg-surface-raised p-5 shadow-card">
          <h2 className="text-lg font-bold text-primary">{t("lessonCard")}</h2>
          <label className="space-y-1">
            <span className={label}>{tCommon("lessonTitleLabel")}</span>
            <input dir="rtl" lang="ur" className={`${input} font-urdu`} value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <p className="text-sm">
            <span className="text-ink-muted">{tCommon("statusLabelColon")}</span>
            <span className="font-bold text-primary">{statusLabels[status] ?? status}</span>
          </p>
          {status === "DRAFT" && (
            <button
              type="button"
              disabled={busy}
              onClick={() => transition("SUBMITTED_FOR_REVIEW")}
              className="w-full rounded-md bg-accent px-4 py-2 text-base font-bold text-white hover:bg-accent-strong disabled:opacity-50"
            >
              {t("submitForReview")}
            </button>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={save}
            className="w-full rounded-md bg-primary px-4 py-2 text-base font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50"
          >
            {t("saveDraft")}
          </button>
          {status === "PUBLISHED" && (
            <p className="rounded-md bg-warning/10 px-3 py-2 text-xs leading-6 text-warning">
              {t("publishedWarning")}
            </p>
          )}
        </div>

        <div className="space-y-3 rounded-lg border border-line bg-surface-raised p-5 shadow-card">
          <h2 className="text-lg font-bold text-primary">{t("newBlock")}</h2>
          <label className="space-y-1">
            <span className={label}>{tCommon("typeLabel")}</span>
            <select
              className={input}
              value={newType}
              onChange={(e) => setNewType(e.target.value as BlockType)}
            >
              {(Object.keys(blockTypeLabels) as BlockType[]).map((bt) => (
                <option key={bt} value={bt}>
                  {blockTypeLabels[bt]}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={addBlock}
            className="w-full rounded-md border border-primary/40 px-4 py-2 text-base font-bold text-primary hover:bg-primary/5"
          >
            {t("addBlock")}
          </button>
        </div>

        {/* version history + restore (Prompt 6 §6) */}
        <div className="space-y-3 rounded-lg border border-line bg-surface-raised p-5 shadow-card">
          <h2 className="text-lg font-bold text-primary">{t("versionHistory")}</h2>
          {versions.length === 0 && (
            <p className="text-sm text-ink-muted">{t("noVersions")}</p>
          )}
          <ol className="space-y-2">
            {versions.map((v) => (
              <li key={v.id} className="rounded-md border border-line/70 bg-surface-alt/40 px-3 py-2 text-sm">
                <p className="font-bold text-primary">
                  {t("versionLabel", { number: v.versionNumber })}
                  <span className="ms-2 font-normal text-ink-muted">
                    {new Date(v.createdAt).toLocaleDateString(locale === "ur" ? "ur-PK" : "en-GB")} · {v.editorNameUr ?? "—"}
                  </span>
                </p>
                {v.changeSummaryUr && <p dir="rtl" lang="ur" className="mt-0.5 font-urdu text-xs text-ink-muted">{v.changeSummaryUr}</p>}
                <button
                  type="button"
                  disabled={busy || status === "PUBLISHED"}
                  onClick={() => restore(v.versionNumber)}
                  className="mt-1.5 rounded-md border border-primary/40 px-3 py-1 text-xs font-bold text-primary hover:bg-primary/5 disabled:opacity-40"
                >
                  {t("restoreVersion")}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </aside>

      <div className="space-y-4">
        {message && (
          <p
            role="status"
            className={`rounded-md px-4 py-2.5 text-sm font-bold ${
              message.kind === "ok" ? "bg-success/10 text-success" : "bg-danger/10 text-danger"
            }`}
          >
            {message.text}
          </p>
        )}

        {blocks.length === 0 && (
          <p className="rounded-lg border border-dashed border-line px-5 py-8 text-center text-ink-muted">
            {t("noBlocks")}
          </p>
        )}

        {blocks.map((block, i) => (
          <div
            key={block.key}
            className={`rounded-lg border bg-surface-raised px-5 py-4 shadow-card ${
              block.type === "ARABIC_PASSAGE"
                ? "border-accent/50"
                : block.type === "URDU_TRANSLATION"
                  ? "border-primary/40"
                  : "border-line"
            }`}
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-surface-alt px-3 py-1 text-xs font-bold text-ink-muted">
                  {t("blockIndex", { number: i + 1 })} {blockTypeLabels[block.type]}
                </span>
                <select
                  aria-label={t("sectionAria")}
                  className="rounded-full border border-line bg-surface-raised px-2 py-1 text-xs text-ink-muted"
                  value={block.sectionKey ?? ""}
                  onChange={(e) =>
                    setBlocks((prev) =>
                      prev.map((b) =>
                        b.key === block.key
                          ? { ...b, sectionKey: (e.target.value || undefined) as LessonSectionKey | undefined }
                          : b,
                      ),
                    )
                  }
                >
                  <option value="">{t("noSectionSelected")}</option>
                  {LESSON_SECTION_KEYS.filter((k) => k !== "TITLE").map((k) => (
                    <option key={k} value={k}>
                      {sectionLabels[k]}
                    </option>
                  ))}
                </select>
              </span>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => move(i, -1)} aria-label={t("moveUp")} className="rounded px-2 py-1 text-sm hover:bg-surface-alt">↑</button>
                <button type="button" onClick={() => move(i, 1)} aria-label={t("moveDown")} className="rounded px-2 py-1 text-sm hover:bg-surface-alt">↓</button>
                <button
                  type="button"
                  onClick={() => setBlocks((prev) => prev.filter((b) => b.key !== block.key))}
                  aria-label={t("deleteBlock")}
                  className="rounded px-2 py-1 text-sm text-danger hover:bg-danger/10"
                >
                  ✕
                </button>
              </div>
            </div>

            <BlockFields block={block} setField={(f, v) => setField(block.key, f, v)} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Structured per-type fields (mirrors lib/validation/content.ts payloads). */
function BlockFields({
  block,
  setField,
}: {
  block: EditorBlock;
  setField: (field: string, value: unknown) => void;
}) {
  const t = useTranslations("admin.editor.fields");
  const tEditor = useTranslations("admin.editor");
  const tCommon = useTranslations("admin.common");
  const d = block.data;
  const field = (
    label: string,
    value: unknown,
    onChange: (v: string) => void,
    rows = 3,
    dir?: "rtl" | "ltr",
    lang?: string,
    cls = "",
    placeholder?: string,
  ) => (
    <label className="mt-2 block space-y-1">
      <span className="text-xs font-bold">{label}</span>
      <textarea
        rows={rows}
        dir={dir}
        lang={lang}
        placeholder={placeholder}
        className={`${input} ${cls}`}
        value={String(value ?? "")}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
  const inp = (
    label: string,
    value: unknown,
    onChange: (v: string) => void,
    dir?: "rtl" | "ltr",
    lang?: string,
    cls = "",
    placeholder?: string,
  ) => (
    <label className="mt-2 block space-y-1">
      <span className="text-xs font-bold">{label}</span>
      <input
        dir={dir}
        lang={lang}
        placeholder={placeholder}
        className={`${input} ${cls}`}
        value={String(value ?? "")}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );

  switch (block.type) {
    case "ARABIC_PASSAGE":
      return (
        <div>
          {field(t("arabicText"), d.textAr, (v) => setField("textAr", v), 2, "rtl", "ar", "font-arabic text-lg")}
          {field(t("sourceRef"), d.source, (v) => setField("source", v), 2, "rtl", "ur", "font-urdu")}
          {inp(t("volume"), d.volume, (v) => setField("volume", v), "rtl", "ur", "font-urdu")}
          {inp(t("page"), d.page, (v) => setField("page", v), "rtl", "ur", "font-urdu")}
        </div>
      );
    case "URDU_TRANSLATION":
      return (
        <div>
          {field(t("text"), d.textUr, (v) => setField("textUr", v), 3, "rtl", "ur", "font-urdu")}
          <label className="mt-2 block space-y-1">
            <span className="text-xs font-bold">{t("translationOf")}</span>
            <select
              className={input}
              value={String(d.arabicBlockOrder ?? "")}
              onChange={(e) => setField("arabicBlockOrder", Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                <option key={n} value={n}>
                  {t("blockNumber", { number: n })}
                </option>
              ))}
            </select>
          </label>
        </div>
      );
    case "EXPLANATION_UR":
      return (
        <div>
          {inp(t("titleOptional"), d.title, (v) => setField("title", v), "rtl", "ur", "font-urdu")}
          {field(t("urduExplanation"), d.text, (v) => setField("text", v), 5, "rtl", "ur", "font-urdu")}
        </div>
      );
    case "EXAMPLE":
      return field(t("examplesItems"), d.items, (v) => setField("items", v), 4, "rtl", "ur", "font-urdu");
    case "TABLE":
      return (
        <div>
          {inp(t("tableCaption"), d.caption, (v) => setField("caption", v), "rtl", "ur", "font-urdu")}
          {field(t("tableColumns"), d.headers, (v) => setField("headers", v), 1, "rtl", "ur", "font-urdu")}
          {field(t("tableRows"), d.rows, (v) => setField("rows", v), 4, "rtl", "ur", "font-urdu")}
        </div>
      );
    case "DEFINITION":
      return (
        <div>
          {inp(t("termAr"), d.termAr, (v) => setField("termAr", v), "rtl", "ar", "font-arabic")}
          {inp(t("termUr"), d.termUr, (v) => setField("termUr", v), "rtl", "ur", "font-urdu")}
          {field(t("definition"), d.text, (v) => setField("text", v), 3, "rtl", "ur", "font-urdu")}
        </div>
      );
    case "EXERCISE":
      return (
        <div>
          {field(t("question"), d.question, (v) => setField("question", v), 2, "rtl", "ur", "font-urdu")}
          {field(t("answerHidden"), d.answer, (v) => setField("answer", v), 2, "rtl", "ur", "font-urdu")}
        </div>
      );
    case "GLOSSARY":
      return field(t("glossaryItems"), d.items, (v) => setField("items", v), 4, "rtl", "ur", "font-urdu");
    case "SUMMARY":
      return field(t("summaryPoints"), d.points, (v) => setField("points", v), 4, "rtl", "ur", "font-urdu");
    case "CALLOUT":
      return (
        <div>
          <label className="mt-2 block space-y-1">
            <span className="text-xs font-bold">{tCommon("typeLabel")}</span>
            <select className={input} value={String(d.variant ?? "note")} onChange={(e) => setField("variant", e.target.value)}>
              <option value="note">{tEditor("calloutVariants.note")}</option>
              <option value="definition">{tEditor("calloutVariants.definition")}</option>
              <option value="warning">{tEditor("calloutVariants.warning")}</option>
              <option value="tip">{tEditor("calloutVariants.tip")}</option>
            </select>
          </label>
          {inp(t("title"), d.title, (v) => setField("title", v), "rtl", "ur", "font-urdu")}
          {field(t("text"), d.text, (v) => setField("text", v), 3, "rtl", "ur", "font-urdu")}
        </div>
      );
    case "FOOTNOTE":
      return field(t("text"), d.text, (v) => setField("text", v), 2, "rtl", "ur", "font-urdu");
    case "REFERENCE":
      return (
        <div>
          {field(t("citationUr"), d.citationUr, (v) => setField("citationUr", v), 2, "rtl", "ur", "font-urdu")}
          {inp(t("urlOptional"), d.sourceUrl, (v) => setField("sourceUrl", v), "ltr", undefined, "", "https://…")}
        </div>
      );
    case "EDITOR_NOTE":
      return field(t("text"), d.text, (v) => setField("text", v), 2, "rtl", "ur", "font-urdu");
    case "VIDEO":
      return inp(t("videoId"), d.videoId, (v) => setField("videoId", v), "ltr", undefined, "", "dQw4w9WgXcQ");
    case "IMAGE":
      return (
        <div>
          {inp(t("imageUrl"), d.url, (v) => setField("url", v), "ltr", undefined, "", "/courses/…svg or https://…")}
          {inp(t("altUr"), d.altUr, (v) => setField("altUr", v), "rtl", "ur", "font-urdu")}
          {inp(t("captionOptional"), d.captionUr, (v) => setField("captionUr", v), "rtl", "ur", "font-urdu")}
          {inp(t("licenseOptional"), d.licenseUr, (v) => setField("licenseUr", v), "rtl", "ur", "font-urdu")}
        </div>
      );
    case "ATTACHMENT":
      return (
        <div>
          {inp(t("fileUrl"), d.url, (v) => setField("url", v), "ltr", undefined, "", "https://…")}
          {inp(t("labelUr"), d.labelUr, (v) => setField("labelUr", v), "rtl", "ur", "font-urdu")}
          <label className="mt-2 block space-y-1">
            <span className="text-xs font-bold">{tCommon("licenseLabel")}</span>
            <select className={input} value={String(d.licenseStatus ?? "RESEARCHING")} onChange={(e) => setField("licenseStatus", e.target.value)}>
              <option value="PUBLIC_DOMAIN">{tCommon("copyright.PUBLIC_DOMAIN")}</option>
              <option value="LICENSED">{tCommon("copyright.LICENSED")}</option>
              <option value="RESEARCHING">{tCommon("copyright.RESEARCHING")}</option>
            </select>
          </label>
        </div>
      );
    case "MATH":
      return (
        <div>
          {field(t("notation"), d.notation, (v) => setField("notation", v), 2, "ltr")}
          {inp(t("noteUrOptional"), d.noteUr, (v) => setField("noteUr", v), "rtl", "ur", "font-urdu")}
        </div>
      );
    case "NARRATORS":
      return (
        <div>
          {field(t("narratorsItems"), d.items, (v) => setField("items", v), 4, "rtl", "ur", "font-urdu")}
          {inp(t("conclusionOptional"), d.conclusionUr, (v) => setField("conclusionUr", v), "rtl", "ur", "font-urdu")}
        </div>
      );
    default:
      return null;
  }
}
