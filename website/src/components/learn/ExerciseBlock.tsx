"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { EXERCISE_TYPE_LABELS_UR, type ExerciseType } from "@/lib/constants/production";

/**
 * Exercise with answer-key reveal. The question and answer are CONTENT
 * (recorded Urdu); the reveal buttons are interface (translated).
 * Prompt 12: exercises carry a category badge, MULTIPLE_CHOICE options
 * and an ANSWER_KEY explanation under the revealed answer.
 */
export function ExerciseBlock({
  question,
  answer,
  number,
  exerciseType,
  options,
  answerIndex,
  explanationUr,
}: {
  question: string;
  answer: string;
  number: number;
  exerciseType?: ExerciseType;
  options?: string[];
  answerIndex?: number;
  explanationUr?: string;
}) {
  const t = useTranslations("reader");
  const [open, setOpen] = useState(false);
  return (
    <div dir="rtl" lang="ur" className="rounded-lg border border-line bg-surface-raised px-5 py-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="font-urdu flex-1 text-base leading-8">
          <span className="me-2 inline-grid size-7 place-items-center rounded-full bg-primary/10 text-sm font-bold text-primary">
            {number}
          </span>
          {question}
        </p>
        {exerciseType && (
          <span className="font-urdu shrink-0 rounded-full border border-accent/40 bg-accent/10 px-3 py-0.5 text-xs font-bold text-accent">
            {EXERCISE_TYPE_LABELS_UR[exerciseType]}
          </span>
        )}
      </div>
      {options && options.length > 0 && (
        <ol className="font-urdu mt-3 grid gap-1.5 sm:grid-cols-2" dir="rtl" lang="ur">
          {options.map((opt, i) => (
            <li
              key={opt}
              className={`rounded-md border px-3 py-1.5 text-base leading-7 ${
                open && answerIndex === i + 1
                  ? "border-success/60 bg-success/10 font-bold"
                  : "border-line bg-surface-alt/50"
              }`}
            >
              <span className="me-1.5 font-bold text-primary">{["۱", "۲", "۳", "۴", "۵", "۶"][i] ?? i + 1}.</span>
              {opt}
              {open && answerIndex === i + 1 && (
                <span className="ms-2 text-sm font-bold text-success">✓</span>
              )}
            </li>
          ))}
        </ol>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="mt-3 rounded-md border border-primary/40 px-4 py-1.5 text-sm font-bold text-primary transition-colors hover:bg-primary/10"
      >
        {open ? t("hideAnswer") : t("showAnswer")}
      </button>
      {open && (
        <div className="mt-3 rounded-md border-s-4 border-success/60 bg-success/5 px-4 py-3">
          <p className="font-urdu text-base leading-8">
            <span className="font-bold text-success">{t("answerLabel")}</span>
            {answer}
          </p>
          {explanationUr && (
            <p className="font-urdu mt-2 border-t border-line/60 pt-2 text-sm leading-7 text-ink-muted">
              <span className="font-bold text-ink-muted">{t("explanationLabel")}</span>
              {explanationUr}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function VocabularyList({
  items,
}: {
  items: { ar: string; root?: string; ur: string; note?: string }[];
}) {
  const t = useTranslations("reader");
  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-surface-raised shadow-card">
      <table className="w-full min-w-[28rem] text-base">
        <caption className="px-4 pt-3 text-start text-sm text-ink-muted">
          {t("vocabCaption")}
        </caption>
        <thead className="bg-surface-alt">
          <tr>
            <th scope="col" className="px-4 py-2.5 text-start font-bold">{t("vocabArabic")}</th>
            <th scope="col" className="px-4 py-2.5 text-start font-bold">{t("vocabMeaning")}</th>
            <th scope="col" className="px-4 py-2.5 text-start font-bold">{t("vocabNote")}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.ar} className="border-t border-line/80">
              <td dir="rtl" lang="ar" className="px-4 py-2.5 font-arabic text-lg">
                {item.ar}
                {item.root && (
                  <span dir="rtl" lang="ur" className="font-urdu ms-2 text-xs text-ink-muted">
                    {t("vocabRoot", { root: item.root })}
                  </span>
                )}
              </td>
              <td className="font-urdu px-4 py-2.5" dir="rtl" lang="ur">{item.ur}</td>
              <td className="font-urdu px-4 py-2.5 text-sm text-ink-muted" dir="rtl" lang="ur">
                {item.note ?? "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
