"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LESSON_SECTION_KEYS,
  LESSON_SECTION_LABELS_UR,
  type LessonSectionKey,
} from "@/lib/constants/content";

/**
 * Full lesson block editor (Prompt 6 §4): all 17 typed blocks, structured
 * per-type fields, mixed RTL/LTR, add/remove/reorder, save (versions every
 * save) and submit for review — through the real admin APIs.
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

export const BLOCK_TYPE_LABELS: Record<BlockType, string> = {
  ARABIC_PASSAGE: "عربی اقتباس",
  URDU_TRANSLATION: "اردو ترجمہ",
  EXPLANATION_UR: "اردو تشریح",
  EXAMPLE: "مثالیں",
  TABLE: "جدول",
  DEFINITION: "تعریف",
  EXERCISE: "مشق",
  GLOSSARY: "لغت",
  SUMMARY: "خلاصہ",
  CALLOUT: "نوٹ/تنبیہ",
  FOOTNOTE: "پراپا",
  REFERENCE: "علمی حوالہ",
  EDITOR_NOTE: "ایڈیٹر نوٹ",
  VIDEO: "یوٹیوب ویڈیو",
  IMAGE: "تصویر/خاکہ",
  ATTACHMENT: "ملف",
  MATH: "ریاضیاتی علامت",
  NARRATORS: "سلسلۂ روایت",
};

export interface LessonVersionRow {
  id: string;
  versionNumber: number;
  editorNameUr: string | null;
  changeSummaryUr: string | null;
  createdAt: string;
}

const STATUS_LABELS: Record<string, string> = {
  DRAFT: "مسودہ",
  SUBMITTED_FOR_REVIEW: "جائزے کے لیے پیش",
  ACADEMIC_REVIEW: "علمی جائزہ",
  LANGUAGE_REVIEW: "لسانی جائزہ",
  APPROVED: "منظور",
  PUBLISHED: "شائع شدہ",
  RETIRED: "ریٹائرڈ",
};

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
  const router = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [status] = useState(initialStatus);
  const [blocks, setBlocks] = useState<EditorBlock[]>(initialBlocks);
  const [newType, setNewType] = useState<BlockType>("EXPLANATION_UR");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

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
        setMessage({ kind: "err", text: data.errorUr ?? data.error ?? "محفوظ نہیں ہوا" });
        return;
      }
      setMessage({ kind: "ok", text: `محفوظ ہو گیا — ورژن ${data.data?.lessonVersion ?? "?"} بنا` });
      router.refresh();
    } catch {
      setMessage({ kind: "err", text: "رابطہ ناکام رہا" });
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
        setMessage({ kind: "err", text: data.errorUr ?? data.error ?? "تبدیلی ناکام رہی" });
        return;
      }
      setMessage({ kind: "ok", text: "حالت بدل گئی" });
      router.refresh();
    } catch {
      setMessage({ kind: "err", text: "رابطہ ناکام رہا" });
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
        setMessage({ kind: "err", text: data.errorUr ?? data.error ?? "بحالی ناکام رہی" });
        return;
      }
      setMessage({ kind: "ok", text: `نسخہ ${versionNumber} بحال ہو گیا (نیا ورژن بنا)` });
      router.refresh();
    } catch {
      setMessage({ kind: "err", text: "رابطہ ناکام رہا" });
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
    <div dir="rtl" lang="ur" className="grid gap-6 lg:grid-cols-[19rem_minmax(0,1fr)]">
      <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
        <div className="space-y-3 rounded-lg border border-line bg-surface-raised p-5 shadow-card">
          <h2 className="text-lg font-bold text-primary">سبق</h2>
          <label className="space-y-1">
            <span className={label}>عنوانِ سبق</span>
            <input className={input} value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <p className="text-sm">
            <span className="text-ink-muted">حالت: </span>
            <span className="font-bold text-primary">{STATUS_LABELS[status] ?? status}</span>
          </p>
          {status === "DRAFT" && (
            <button
              type="button"
              disabled={busy}
              onClick={() => transition("SUBMITTED_FOR_REVIEW")}
              className="w-full rounded-md bg-accent px-4 py-2 text-base font-bold text-white hover:bg-accent-strong disabled:opacity-50"
            >
              جائزے کے لیے پیش کریں
            </button>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={save}
            className="w-full rounded-md bg-primary px-4 py-2 text-base font-bold text-on-primary hover:bg-primary-soft disabled:opacity-50"
          >
            مسودہ محفوظ کریں
          </button>
          {status === "PUBLISHED" && (
            <p className="rounded-md bg-warning/10 px-3 py-2 text-xs leading-6 text-warning">
              شائع شدہ سبق براہِ راست تبدیل نہیں ہو سکتا — تصحیح کے لیے پہلے ریٹائرڈ سلسلہ
              چلائیں۔
            </p>
          )}
        </div>

        <div className="space-y-3 rounded-lg border border-line bg-surface-raised p-5 shadow-card">
          <h2 className="text-lg font-bold text-primary">نیا بلاک</h2>
          <label className="space-y-1">
            <span className={label}>قسم</span>
            <select
              className={input}
              value={newType}
              onChange={(e) => setNewType(e.target.value as BlockType)}
            >
              {(Object.keys(BLOCK_TYPE_LABELS) as BlockType[]).map((t) => (
                <option key={t} value={t}>
                  {BLOCK_TYPE_LABELS[t]}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={addBlock}
            className="w-full rounded-md border border-primary/40 px-4 py-2 text-base font-bold text-primary hover:bg-primary/5"
          >
            بلاک شامل کریں
          </button>
        </div>

        {/* version history + restore (Prompt 6 §6) */}
        <div className="space-y-3 rounded-lg border border-line bg-surface-raised p-5 shadow-card">
          <h2 className="text-lg font-bold text-primary">ورژن ہسٹری</h2>
          {versions.length === 0 && (
            <p className="text-sm text-ink-muted">ابھی کوئی ورژن نہیں — پہلی محفوظ کرنے پر بنا۔</p>
          )}
          <ol className="space-y-2">
            {versions.map((v) => (
              <li key={v.id} className="rounded-md border border-line/70 bg-surface-alt/40 px-3 py-2 text-sm">
                <p className="font-bold text-primary">
                  ورژن {v.versionNumber}
                  <span className="ms-2 font-normal text-ink-muted">
                    {new Date(v.createdAt).toLocaleDateString("ur-PK")} · {v.editorNameUr ?? "—"}
                  </span>
                </p>
                {v.changeSummaryUr && <p className="mt-0.5 text-xs text-ink-muted">{v.changeSummaryUr}</p>}
                <button
                  type="button"
                  disabled={busy || status === "PUBLISHED"}
                  onClick={() => restore(v.versionNumber)}
                  className="mt-1.5 rounded-md border border-primary/40 px-3 py-1 text-xs font-bold text-primary hover:bg-primary/5 disabled:opacity-40"
                >
                  یہ نسخہ بحال کریں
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
            ابھی کوئی بلاک نہیں — بائیں طرف سے نیا بلاک شامل کیجیے۔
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
                  {i + 1}۔ {BLOCK_TYPE_LABELS[block.type]}
                </span>
                <select
                  aria-label="حصہ"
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
                  <option value="">— کوئی حصہ منتخب نہیں —</option>
                  {LESSON_SECTION_KEYS.filter((k) => k !== "TITLE").map((k) => (
                    <option key={k} value={k}>
                      {LESSON_SECTION_LABELS_UR[k]}
                    </option>
                  ))}
                </select>
              </span>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => move(i, -1)} aria-label="اوپر" className="rounded px-2 py-1 text-sm hover:bg-surface-alt">↑</button>
                <button type="button" onClick={() => move(i, 1)} aria-label="نیچے" className="rounded px-2 py-1 text-sm hover:bg-surface-alt">↓</button>
                <button
                  type="button"
                  onClick={() => setBlocks((prev) => prev.filter((b) => b.key !== block.key))}
                  aria-label="حذف"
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
  const d = block.data;
  const t = (field: string, value: unknown, onChange: (v: string) => void, rows = 3, dir?: "rtl" | "ltr", lang?: string, cls = "") => (
    <label className="mt-2 block space-y-1">
      <span className="text-xs font-bold">{field}</span>
      <textarea
        rows={rows}
        dir={dir}
        lang={lang}
        className={`${input} ${cls}`}
        value={String(value ?? "")}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
  const i = (field: string, value: unknown, onChange: (v: string) => void, dir?: "rtl" | "ltr", placeholder?: string) => (
    <label className="mt-2 block space-y-1">
      <span className="text-xs font-bold">{field}</span>
      <input
        dir={dir}
        placeholder={placeholder}
        className={input}
        value={String(value ?? "")}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );

  switch (block.type) {
    case "ARABIC_PASSAGE":
      return (
        <div>
          {t("متنِ عربی (مکمل اعراب کے ساتھ)", d.textAr, (v) => setField("textAr", v), 2, "rtl", "ar", "font-arabic text-lg")}
          {i("حوالہ (مصنف/کتاب)", d.source, (v) => setField("source", v))}
          {i("جزء", d.volume, (v) => setField("volume", v))}
          {i("صفحہ", d.page, (v) => setField("page", v))}
        </div>
      );
    case "URDU_TRANSLATION":
      return (
        <div>
          {t("اردو ترجمہ", d.textUr, (v) => setField("textUr", v), 3)}
          <label className="mt-2 block space-y-1">
            <span className="text-xs font-bold">کس عربی بلاک کا ترجمہ (ترتیب نمبر)</span>
            <select
              className={input}
              value={String(d.arabicBlockOrder ?? "")}
              onChange={(e) => setField("arabicBlockOrder", Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                <option key={n} value={n}>
                  بلاک {n}
                </option>
              ))}
            </select>
          </label>
        </div>
      );
    case "EXPLANATION_UR":
      return (
        <div>
          {i("عنوان (اختیاری)", d.title, (v) => setField("title", v))}
          {t("اردو تشریح", d.text, (v) => setField("text", v), 5)}
        </div>
      );
    case "EXAMPLE":
      return t("مثالیں — ہر سطر: عربی | اردو", d.items, (v) => setField("items", v), 4);
    case "TABLE":
      return (
        <div>
          {i("جدول کا عنوان (اختیاری)", d.caption, (v) => setField("caption", v))}
          {t("کالم (| سے الگ)", d.headers, (v) => setField("headers", v), 1)}
          {t("سطریں — ہر سطر: خلیہ | خلیہ | …", d.rows, (v) => setField("rows", v), 4)}
        </div>
      );
    case "DEFINITION":
      return (
        <div>
          {i("اصطلاح (عربی)", d.termAr, (v) => setField("termAr", v), "rtl", "ar")}
          {i("اصطلاح (اردو)", d.termUr, (v) => setField("termUr", v))}
          {t("تعریف", d.text, (v) => setField("text", v), 3)}
        </div>
      );
    case "EXERCISE":
      return (
        <div>
          {t("سوال", d.question, (v) => setField("question", v), 2)}
          {t("جواب (طلبہ سے پوشیدہ رہتا ہے)", d.answer, (v) => setField("answer", v), 2)}
        </div>
      );
    case "GLOSSARY":
      return t("لغت — ہر سطر: عربی | اردو | نوٹ", d.items, (v) => setField("items", v), 4);
    case "SUMMARY":
      return t("نکات — ہر سطر ایک نکتہ", d.points, (v) => setField("points", v), 4);
    case "CALLOUT":
      return (
        <div>
          <label className="mt-2 block space-y-1">
            <span className="text-xs font-bold">قسم</span>
            <select className={input} value={String(d.variant ?? "note")} onChange={(e) => setField("variant", e.target.value)}>
              <option value="note">نوٹ</option>
              <option value="definition">تعریف</option>
              <option value="warning">تنبیہ</option>
              <option value="tip">اشارہ</option>
            </select>
          </label>
          {i("عنوان", d.title, (v) => setField("title", v))}
          {t("متن", d.text, (v) => setField("text", v), 3)}
        </div>
      );
    case "FOOTNOTE":
      return t("پراپا", d.text, (v) => setField("text", v), 2);
    case "REFERENCE":
      return (
        <div>
          {t("علمی حوالہ (اردو)", d.citationUr, (v) => setField("citationUr", v), 2)}
          {i("URL (اختیاری)", d.sourceUrl, (v) => setField("sourceUrl", v), "ltr", "https://…")}
        </div>
      );
    case "EDITOR_NOTE":
      return t("ایڈیٹر نوٹ", d.text, (v) => setField("text", v), 2);
    case "VIDEO":
      return i("یوٹیوب ویڈیو ID (اختیاری مواد)", d.videoId, (v) => setField("videoId", v), "ltr", "dQw4w9WgXcQ");
    case "IMAGE":
      return (
        <div>
          {i("تصویر کا لنک", d.url, (v) => setField("url", v), "ltr", "https://…")}
          {i("متبادل متن (اردو)", d.altUr, (v) => setField("altUr", v))}
          {i("تعلیق (اختیاری)", d.captionUr, (v) => setField("captionUr", v))}
          {i("لائسنس (اختیاری)", d.licenseUr, (v) => setField("licenseUr", v))}
        </div>
      );
    case "ATTACHMENT":
      return (
        <div>
          {i("فائل کا لنک", d.url, (v) => setField("url", v), "ltr", "https://…")}
          {i("ملف کا نام (اردو)", d.labelUr, (v) => setField("labelUr", v))}
          <label className="mt-2 block space-y-1">
            <span className="text-xs font-bold">لائسنس</span>
            <select className={input} value={String(d.licenseStatus ?? "RESEARCHING")} onChange={(e) => setField("licenseStatus", e.target.value)}>
              <option value="PUBLIC_DOMAIN">عام</option>
              <option value="LICENSED">لائسنس یافتہ</option>
              <option value="RESEARCHING">تحقیق جاری</option>
            </select>
          </label>
        </div>
      );
    case "MATH":
      return (
        <div>
          {t("علامتی عبارت (بائیں سے دائیں)", d.notation, (v) => setField("notation", v), 2, "ltr", undefined as unknown as string)}
          {i("نوٹ (اردو، اختیاری)", d.noteUr, (v) => setField("noteUr", v))}
        </div>
      );
    case "NARRATORS":
      return (
        <div>
          {t(
            "راوی — ہر سطر: عربی نام | اردو نام | مقام (اختیاری)",
            d.items,
            (v) => setField("items", v),
            4,
          )}
          {i("خلاصہ (اختیاری)", d.conclusionUr, (v) => setField("conclusionUr", v))}
        </div>
      );
    default:
      return null;
  }
}
