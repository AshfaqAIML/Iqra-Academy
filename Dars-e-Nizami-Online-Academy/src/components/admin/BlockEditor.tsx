"use client";

import { useState } from "react";
import type { Lesson } from "@/lib/types";
import { useToast } from "@/components/ui/Toast";
import { ToastProvider } from "@/components/ui/Toast";
import { Field, Input, Select, Textarea } from "@/components/ui/FormFields";

type EditableKind = "arabic" | "translation" | "explanation" | "exercise";

interface EditableBlock {
  id: number;
  kind: EditableKind;
  text: string;
  answer?: string;
}

const KIND_LABELS: Record<EditableKind, string> = {
  arabic: "عربی متن",
  translation: "اردو ترجمہ",
  explanation: "تفصیلی تشریح",
  exercise: "مشق",
};

const KIND_HINTS: Record<EditableKind, string> = {
  arabic: "عربی متن مع کتبی حوالہ — فوراً نیچے اردو ترجمہ شامل کیجیے",
  translation: "اوپر کے عربی متن کا اردو ترجمہ",
  explanation: "اردو میں تفصیلی تشریح، مثالیں اور وضاحت",
  exercise: "سوال اور اس کا جواب (جواب طلبہ کے لیے چھپا رہتا ہے)",
};

/**
 * Lesson editor UI (design phase) — structured block editing: add, edit,
 * reorder and remove blocks; Arabic and translation blocks are always
 * visually distinct. Persistence, versioning and the review workflow
 * arrive with the CMS phase (Prompt 6).
 */
function EditorInner({ lesson }: { lesson: Lesson }) {
  const { notify } = useToast();
  const [title, setTitle] = useState(lesson.titleUr);
  const [status, setStatus] = useState(lesson.status);
  const [blocks, setBlocks] = useState<EditableBlock[]>(() =>
    lesson.blocks
      .filter(
        (b) =>
          b.kind === "arabic" ||
          b.kind === "translation" ||
          b.kind === "explanation" ||
          b.kind === "exercise",
      )
      .slice(0, 8)
      .map((b, i) => ({
        id: i + 1,
        kind: b.kind as EditableKind,
        text: b.kind === "exercise" ? b.question : b.text,
        answer: b.kind === "exercise" ? b.answer : undefined,
      })),
  );
  const [newKind, setNewKind] = useState<EditableKind>("explanation");
  const [newText, setNewText] = useState("");

  const addBlock = () => {
    if (!newText.trim()) return;
    setBlocks((prev) => [
      ...prev,
      { id: Date.now(), kind: newKind, text: newText.trim(), answer: newKind === "exercise" ? "جواب یہاں لکھیے" : undefined },
    ]);
    setNewText("");
    notify("نیا بلاک شامل ہو گیا (ڈیمو — محفوظ نہیں)", "info");
  };

  const move = (index: number, dir: -1 | 1) => {
    setBlocks((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const submitForReview = () => {
    notify("یہ ڈیمو ایڈیٹر ہے — محفوظ کرنا اور جائزے کے لیے پیش کرنا مرحلۂ ۳ و ۶ میں فعال ہوگا۔", "info");
  };

  return (
    <div dir="rtl" lang="ur" className="grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
        <div className="space-y-4 rounded-lg border border-line bg-surface-raised p-5 shadow-card">
          <h2 className="text-lg font-bold text-primary">سبق کی تفصیل</h2>
          <Field label="عنوانِ سبق" htmlFor="lesson-title">
            <Input id="lesson-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <Field label="کتاب" htmlFor="lesson-book">
            <Input id="lesson-book" defaultValue="میزان الصرف (متن)" readOnly className="bg-surface-alt/60" />
          </Field>
          <Field label="حالت" htmlFor="lesson-status" hint="جائزے کے بغیر کچھ بھی «شائع شدہ» نہیں ہو سکتا۔">
            <Select id="lesson-status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
              <option value="draft">مسودہ</option>
              <option value="in-review">جائزے میں</option>
              <option value="demo">ڈیمانسٹریشن</option>
              <option value="published">شائع شدہ</option>
            </Select>
          </Field>
        </div>

        <div className="space-y-4 rounded-lg border border-line bg-surface-raised p-5 shadow-card">
          <h2 className="text-lg font-bold text-primary">نیا بلاک شامل کیجیے</h2>
          <Field label="قسم" htmlFor="block-kind" hint={KIND_HINTS[newKind]}>
            <Select id="block-kind" value={newKind} onChange={(e) => setNewKind(e.target.value as EditableKind)}>
              {(Object.keys(KIND_LABELS) as EditableKind[]).map((k) => (
                <option key={k} value={k}>
                  {KIND_LABELS[k]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="متن" htmlFor="block-text">
            <Textarea id="block-text" rows={3} value={newText} onChange={(e) => setNewText(e.target.value)} />
          </Field>
          <button
            type="button"
            onClick={addBlock}
            className="w-full rounded-md bg-primary px-4 py-2 text-base text-on-primary hover:bg-primary-soft"
          >
            بلاک شامل کریں
          </button>
        </div>
      </aside>

      <div className="space-y-4">
        {blocks.map((block, i) => (
          <div key={block.id} className={`rounded-lg border bg-surface-raised px-5 py-4 shadow-card ${block.kind === "arabic" ? "border-accent/50" : block.kind === "translation" ? "border-primary/40" : "border-line"}`}>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${block.kind === "arabic" ? "bg-accent/10 text-accent" : block.kind === "translation" ? "bg-primary/10 text-primary" : "bg-surface-alt text-ink-muted"}`}
              >
                {KIND_LABELS[block.kind]}
              </span>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => move(i, -1)} aria-label="اوپر کیجیے" className="rounded px-2 py-1 text-sm hover:bg-surface-alt">
                  ↑
                </button>
                <button type="button" onClick={() => move(i, 1)} aria-label="نیچے کیجیے" className="rounded px-2 py-1 text-sm hover:bg-surface-alt">
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => setBlocks((prev) => prev.filter((b) => b.id !== block.id))}
                  aria-label="بلاک حذف کیجیے"
                  className="rounded px-2 py-1 text-sm text-danger hover:bg-danger/10"
                >
                  ✕
                </button>
              </div>
            </div>
            <Textarea
              rows={block.kind === "arabic" ? 2 : 3}
              dir={block.kind === "arabic" ? "rtl" : "auto"}
              lang={block.kind === "arabic" ? "ar" : "ur"}
              value={block.text}
              onChange={(e) =>
                setBlocks((prev) => prev.map((b) => (b.id === block.id ? { ...b, text: e.target.value } : b)))
              }
              className={block.kind === "arabic" ? "font-arabic text-lg" : ""}
            />
            {block.kind === "exercise" && (
              <div className="mt-2">
                <Textarea
                  rows={2}
                  value={block.answer}
                  onChange={(e) =>
                    setBlocks((prev) => prev.map((b) => (b.id === block.id ? { ...b, answer: e.target.value } : b)))
                  }
                  placeholder="درست جواب…"
                />
              </div>
            )}
          </div>
        ))}

        <div className="flex flex-wrap gap-3 border-t border-line pt-4">
          <button type="button" onClick={submitForReview} className="rounded-md bg-accent px-5 py-2.5 text-base text-white hover:bg-accent-strong">
            جائزے کے لیے پیش کریں
          </button>
          <button type="button" onClick={() => notify("ڈیمو — محفوظ کرنا مرحلۂ ۶ میں", "info")} className="rounded-md border border-line px-5 py-2.5 text-base hover:bg-surface-alt">
            مسودہ محفوظ کریں
          </button>
        </div>
      </div>
    </div>
  );
}

export function BlockEditor({ lesson }: { lesson: Lesson }) {
  return (
    <ToastProvider>
      <EditorInner lesson={lesson} />
    </ToastProvider>
  );
}
