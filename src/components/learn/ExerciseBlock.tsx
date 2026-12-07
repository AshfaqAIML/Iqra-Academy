"use client";

import { useState } from "react";

/** Exercise with answer-key reveal. */
export function ExerciseBlock({
  question,
  answer,
  number,
}: {
  question: string;
  answer: string;
  number: number;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div dir="rtl" lang="ur" className="rounded-lg border border-line bg-surface-raised px-5 py-4">
      <p className="font-urdu text-base leading-8">
        <span className="me-2 inline-grid size-7 place-items-center rounded-full bg-primary/10 text-sm font-bold text-primary">
          {number}
        </span>
        {question}
      </p>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="mt-3 rounded-md border border-primary/40 px-4 py-1.5 text-sm font-bold text-primary transition-colors hover:bg-primary/10"
      >
        {open ? "جواب چھپائیں" : "جواب دکھائیں"}
      </button>
      {open && (
        <p className="font-urdu mt-3 rounded-md border-s-4 border-success/60 bg-success/5 px-4 py-3 text-base leading-8">
          <span className="font-bold text-success">جواب: </span>
          {answer}
        </p>
      )}
    </div>
  );
}

export function VocabularyList({
  items,
}: {
  items: { ar: string; root?: string; ur: string; note?: string }[];
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-surface-raised shadow-card">
      <table className="w-full min-w-[28rem] text-base">
        <caption className="px-4 pt-3 text-start text-sm text-ink-muted">
          سبق کے الفاظ — عربی مع اردو
        </caption>
        <thead className="bg-surface-alt">
          <tr>
            <th scope="col" className="px-4 py-2.5 text-start font-bold">عربی</th>
            <th scope="col" className="px-4 py-2.5 text-start font-bold">اردو معنی</th>
            <th scope="col" className="px-4 py-2.5 text-start font-bold">نوٹ</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.ar} className="border-t border-line/80">
              <td dir="rtl" lang="ar" className="px-4 py-2.5 font-arabic text-lg">
                {item.ar}
                {item.root && (
                  <span dir="rtl" lang="ur" className="font-urdu ms-2 text-xs text-ink-muted">
                    (مادہ: {item.root})
                  </span>
                )}
              </td>
              <td className="px-4 py-2.5">{item.ur}</td>
              <td className="px-4 py-2.5 text-sm text-ink-muted">{item.note ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
