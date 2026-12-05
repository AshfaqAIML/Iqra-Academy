import type { LessonBlock } from "@/lib/types";
import {
  ArabicTextBlock,
  UrduTranslationBlock,
  ExplanationBlock,
  EditorNoteBlock,
} from "./TextBlocks";
import { ExerciseBlock, VocabularyList } from "./ExerciseBlock";
import { Callout } from "@/components/ui/Callout";

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mb-3 mt-10 flex items-center gap-3 text-xl font-bold text-primary">
      <span aria-hidden className="gold-rule inline-block w-8" />
      {children}
    </h3>
  );
}

function RtlTable({
  caption,
  headers,
  rows,
  arabicColumn,
}: {
  caption?: string;
  headers: string[];
  rows: string[][];
  arabicColumn?: number;
}) {
  const arCol = arabicColumn ?? 1;
  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-surface-raised shadow-card">
      <table className="w-full min-w-[28rem] text-base">
        {caption && (
          <caption dir="rtl" lang="ur" className="px-4 pt-3 text-start text-sm text-ink-muted">
            {caption}
          </caption>
        )}
        <thead className="bg-surface-alt">
          <tr>
            {headers.map((h) => (
              <th key={h} scope="col" className="px-4 py-2.5 text-start font-bold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-line/80">
              {row.map((cell, j) =>
                j === arCol ? (
                  <td key={j} dir="rtl" lang="ar" className="px-4 py-2.5 font-arabic text-lg">
                    {cell}
                  </td>
                ) : (
                  <td key={j} dir="rtl" lang="ur" className="font-urdu px-4 py-2.5">
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Renders the structured lesson blocks — Arabic and Urdu ALWAYS paired. */
export function LessonBlockRenderer({ blocks }: { blocks: readonly LessonBlock[] }) {
  // Exercise numbering derived up front — render stays pure.
  const exerciseNumbers = new Map<number, number>();
  let n = 0;
  for (let i = 0; i < blocks.length; i++) {
    if (blocks[i].kind === "exercise") exerciseNumbers.set(i, ++n);
  }
  return (
    <div dir="rtl" lang="ur" className="space-y-4">
      {blocks.map((block, i) => {
        switch (block.kind) {
          case "objectives":
            return (
              <section key={i} className="rounded-lg border border-primary/25 bg-primary/5 px-5 py-4">
                <h4 className="mb-2 text-lg font-bold text-primary">مقاصدِ سبق</h4>
                <ul className="list-none space-y-1.5">
                  {block.items.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-base leading-8">
                      <span aria-hidden className="mt-1.5 text-accent">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            );
          case "arabic":
            return <ArabicTextBlock key={i} text={block.text} source={block.source} />;
          case "translation":
            return <UrduTranslationBlock key={i} text={block.text} />;
          case "explanation":
            return <ExplanationBlock key={i} title={block.title} text={block.text} />;
          case "note":
            return <EditorNoteBlock key={i} text={block.text} />;
          case "examples":
            return (
              <div key={i} className="space-y-3">
                <SectionTitle>مثالیں</SectionTitle>
                {block.items.map((ex, j) => (
                  <div key={j} className="rounded-lg border border-line bg-surface-raised px-5 py-4">
                    <p dir="rtl" lang="ar" className="font-arabic text-lg text-ink">
                      {ex.ar}
                    </p>
                    <p className="font-urdu mt-1 text-base text-ink-muted">{ex.ur}</p>
                  </div>
                ))}
              </div>
            );
          case "table":
            return (
              <div key={i} className="space-y-3">
                <SectionTitle>{block.caption ?? "جدول"}</SectionTitle>
                <RtlTable caption={block.caption} headers={block.headers} rows={block.rows} arabicColumn={block.arabicColumn} />
              </div>
            );
          case "vocabulary":
            return (
              <div key={i} className="space-y-3">
                <SectionTitle>الفاظِ سبق</SectionTitle>
                <VocabularyList items={block.items} />
              </div>
            );
          case "exercise":
            return (
              <div key={i} className="space-y-3">
                {(exerciseNumbers.get(i) ?? 0) === 1 && <SectionTitle>مشقیں</SectionTitle>}
                <ExerciseBlock
                  question={block.question}
                  answer={block.answer}
                  number={exerciseNumbers.get(i) ?? 1}
                />
              </div>
            );
          case "callout":
            return <Callout key={i} variant={block.variant} title={block.title} >{block.text}</Callout>;
          case "summary":
            return (
              <section key={i} className="rounded-lg border border-accent/40 bg-accent/5 px-5 py-4">
                <h4 className="mb-2 text-lg font-bold text-accent">خلاصۂ سبق</h4>
                <ul className="list-disc space-y-1.5 px-5 text-base leading-8">
                  {block.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </section>
            );
          case "references":
            return (
              <section key={i} className="rounded-lg border border-line bg-surface-alt/50 px-5 py-4">
                <h4 className="mb-2 text-lg font-bold text-ink">حوالہ جات</h4>
                <ol className="list-decimal space-y-1 px-5 text-sm leading-7 text-ink-muted">
                  {block.items.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ol>
              </section>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
